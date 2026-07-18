// SPDX-License-Identifier: GPL-3.0
pragma solidity >=0.7.0 <0.9.0;

import "./interfaces/IERC20.sol";
import "./interfaces/IERC721.sol";

/// @title Voting with delegation and token-based voting.
contract Ballot {
    // 投票类型枚举
    enum VotingType {
        STANDARD,    // 标准投票（手动授权）
        ERC20,       // ERC20 代币权重投票
        ERC721,      // ERC721 NFT 身份凭证投票
        ERC20_ERC721 // ERC20 + ERC721 叠加投票
    }

    // 单个投票者的结构
    struct Voter {
        uint weight;       // 投票权重（通过委托累加）
        bool voted;        // 是否已投票
        address delegate;  // 委托给的地址
        uint vote;         // 投票的提案索引
    }

    // 单个提案的结构
    struct Proposal {
        bytes32 name;      // 提案名称（最多32字节）
        uint voteCount;    // 累计票数
    }

    address public chairperson;
    uint public startTime;      // 投票开始时间（时间戳）
    uint public endTime;        // 投票结束时间（时间戳）
    VotingType public votingType; // 投票类型
    address public erc20Token;  // ERC20 代币地址（如果使用）
    address public erc721Token; // ERC721 NFT 地址（如果使用）

    // 存储每个地址的投票者信息
    mapping(address => Voter) public voters;

    // 提案数组
    Proposal[] public proposals;

    // 事件
    event VoterRegistered(address indexed voter);
    event Voted(address indexed voter, uint indexed proposal, uint weight);
    event Delegated(address indexed delegator, address indexed delegatee);
    event BallotStarted(uint startTime, uint endTime, VotingType votingType);
    event RightRevoked(address indexed voter, address indexed revokedBy);

    /// 创建新的投票
    /// @param proposalNames 提案名称数组
    /// @param _chairperson 投票管理者地址
    /// @param _startTime 投票开始时间（时间戳）
    /// @param _endTime 投票结束时间（时间戳）
    /// @param _votingType 投票类型
    /// @param _erc20Token ERC20 代币地址（如果使用 ERC20 投票）
    /// @param _erc721Token ERC721 NFT 地址（如果使用 ERC721 投票）
    constructor(
        bytes32[] memory proposalNames,
        address _chairperson,
        uint _startTime,
        uint _endTime,
        VotingType _votingType,
        address _erc20Token,
        address _erc721Token
    ) {
        chairperson = _chairperson;
        startTime = _startTime;
        endTime = _endTime;
        votingType = _votingType;
        erc20Token = _erc20Token;
        erc721Token = _erc721Token;

        require(_endTime > _startTime, "End time must be after start time");

        // 根据投票类型验证配置
        if (_votingType == VotingType.ERC20 || _votingType == VotingType.ERC20_ERC721) {
            require(_erc20Token != address(0), "ERC20 token address is required");
        }
        if (_votingType == VotingType.ERC721 || _votingType == VotingType.ERC20_ERC721) {
            require(_erc721Token != address(0), "ERC721 token address is required");
        }

        // 初始化提案
        for (uint i = 0; i < proposalNames.length; i++) {
            proposals.push(Proposal({
                name: proposalNames[i],
                voteCount: 0
            }));
        }

        // 给主席初始投票权
        if (votingType == VotingType.STANDARD) {
            voters[chairperson].weight = 1;
        }

        emit BallotStarted(_startTime, _endTime, _votingType);
    }

    /// @dev 检查投票是否正在进行中
    function isActive() public view returns (bool) {
        uint now_ = block.timestamp;
        return now_ >= startTime && now_ <= endTime;
    }

    /// @dev 检查投票是否尚未开始
    function isPending() public view returns (bool) {
        return block.timestamp < startTime;
    }

    /// @dev 检查投票是否已结束
    function isEnded() public view returns (bool) {
        return block.timestamp > endTime;
    }

    /// @dev 获取地址的投票权重
    function getVotingWeight(address voter) public view returns (uint) {
        if (votingType == VotingType.STANDARD) {
            return voters[voter].weight;
        }

        uint weight = 0;

        // ERC20 权重（代币余额）
        if (votingType == VotingType.ERC20 || votingType == VotingType.ERC20_ERC721) {
            if (erc20Token != address(0)) {
                weight += IERC20(erc20Token).balanceOf(voter);
            }
        }

        // ERC721 权重（NFT数量）
        if (votingType == VotingType.ERC721 || votingType == VotingType.ERC20_ERC721) {
            if (erc721Token != address(0)) {
                weight += IERC721(erc721Token).balanceOf(voter);
            }
        }

        return weight;
    }

    /// @dev 检查地址是否有投票权
    function hasVotingRights(address voter) public view returns (bool) {
        if (votingType == VotingType.STANDARD) {
            return voters[voter].weight > 0;
        }

        // ERC721 模式需要持有 NFT
        if (votingType == VotingType.ERC721) {
            return IERC721(erc721Token).balanceOf(voter) > 0;
        }

        // ERC20 + ERC721 模式需要同时满足
        if (votingType == VotingType.ERC20_ERC721) {
            return 
                IERC20(erc20Token).balanceOf(voter) > 0 && 
                IERC721(erc721Token).balanceOf(voter) > 0;
        }

        // ERC20 模式需要有代币余额
        return IERC20(erc20Token).balanceOf(voter) > 0;
    }

    // 标准投票模式：给投票者授权投票权（仅主席可调用）
    function giveRightToVote(address voter) external {
        require(
            votingType == VotingType.STANDARD,
            "giveRightToVote only available in STANDARD voting mode"
        );
        require(
            msg.sender == chairperson,
            "Only chairperson can give right to vote."
        );
        require(
            !voters[voter].voted,
            "The voter already voted."
        );
        voters[voter].weight = 1;
        emit VoterRegistered(voter);
    }

    // 标准投票模式：撤销投票者的投票权（仅主席可调用）
    function revokeRightToVote(address voter) external {
        require(
            votingType == VotingType.STANDARD,
            "revokeRightToVote only available in STANDARD voting mode"
        );
        require(
            msg.sender == chairperson,
            "Only chairperson can revoke right to vote."
        );
        require(
            !voters[voter].voted,
            "Cannot revoke right from a voter who already voted."
        );
        require(
            voters[voter].weight > 0,
            "Voter has no voting right to revoke."
        );
        
        // 如果有委托，需要返还委托的权重
        if (voters[voter].delegate != address(0)) {
            voters[voters[voter].delegate].weight += 1;
        }
        
        voters[voter].weight = 0;
        voters[voter].delegate = address(0);
        emit RightRevoked(voter, msg.sender);
    }

    /// 委托投票给其他地址
    function delegate(address to) external {
        require(isActive(), "Voting is not active yet or has ended");
        
        Voter storage sender = voters[msg.sender];
        require(getVotingWeight(msg.sender) > 0, "You have no right to vote");
        require(!sender.voted, "You already voted.");

        require(to != msg.sender, "Self-delegation is disallowed.");

        // 处理委托链
        while (voters[to].delegate != address(0)) {
            to = voters[to].delegate;
            require(to != msg.sender, "Found loop in delegation.");
        }

        Voter storage delegate_ = voters[to];
        require(getVotingWeight(to) > 0, "Delegate has no right to vote");

        sender.voted = true;
        sender.delegate = to;

        uint senderWeight = getVotingWeight(msg.sender);

        if (delegate_.voted) {
            proposals[delegate_.vote].voteCount += senderWeight;
        } else {
            delegate_.weight += senderWeight;
        }
        
        emit Delegated(msg.sender, to);
    }

    /// 投票给指定提案，状态更新
    function vote(uint proposal) external {
        require(isActive(), "Voting is not active yet or has ended");
        require(proposal < proposals.length, "Invalid proposal index");
        
        Voter storage sender = voters[msg.sender];
        
        // 检查投票权
        require(hasVotingRights(msg.sender), "Has no right to vote");
        require(!sender.voted, "Already voted.");
        
        sender.voted = true;
        sender.vote = proposal;

        // 获取投票权重
        uint weight = getVotingWeight(msg.sender);
        
        proposals[proposal].voteCount += weight;
        emit Voted(msg.sender, proposal, weight);
    }

    /// @dev 计算获胜提案
    function winningProposal() public view returns (uint winningProposal_) {
        uint winningVoteCount = 0;
        for (uint p = 0; p < proposals.length; p++) {
            if (proposals[p].voteCount > winningVoteCount) {
                winningVoteCount = proposals[p].voteCount;
                winningProposal_ = p;
            }
        }
    }

    /// 返回获胜提案名称
    function winnerName() external view returns (bytes32 winnerName_) {
        winnerName_ = proposals[winningProposal()].name;
    }

    /// @dev 获取提案数量
    function getProposalCount() public view returns (uint) {
        return proposals.length;
    }
}
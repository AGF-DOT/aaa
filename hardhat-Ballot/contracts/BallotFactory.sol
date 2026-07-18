// SPDX-License-Identifier: GPL-3.0
pragma solidity >=0.7.0 <0.9.0;

import "./Ballot.sol";

/// @title 投票工厂合约
/// @author Your Name
/// @notice 工厂合约模式 - 通过调用函数创建投票合约，节省Gas费用
/// @dev 所有require错误消息使用英文，避免编译问题
contract BallotFactory {
    // 工厂合约所有者地址
    address public owner;
    
    // 存储所有创建的投票合约地址数组
    address[] public ballots;
    
    // 投票合约地址 => 投票描述 (用于记录每个投票的说明)
    mapping(address => string) public ballotDescriptions;
    
    // 投票合约地址 => 创建者地址 (记录谁创建了这个投票)
    mapping(address => address) public ballotCreators;
    
    // 投票合约地址 => 投票类型
    mapping(address => Ballot.VotingType) public ballotVotingTypes;
    
    // 投票合约地址 => ERC20代币地址
    mapping(address => address) public ballotErc20Tokens;
    
    // 投票合约地址 => ERC721代币地址
    mapping(address => address) public ballotErc721Tokens;
    
    /// @notice 投票创建事件
    /// @param ballotAddress 新创建的投票合约地址
    /// @param creator 创建者地址
    /// @param proposalCount 提案数量
    /// @param description 投票描述
    /// @param startTime 投票开始时间
    /// @param endTime 投票结束时间
    /// @param votingType 投票类型
    /// @param erc20Token ERC20代币地址（可选）
    /// @param erc721Token ERC721代币地址（可选）
    event BallotCreated(
        address indexed ballotAddress,
        address indexed creator,
        uint256 proposalCount,
        string description,
        uint startTime,
        uint endTime,
        Ballot.VotingType votingType,
        address erc20Token,
        address erc721Token
    );
    
    /// @notice 构造函数 - 部署时设置所有者为部署者
    constructor() {
        owner = msg.sender;
    }
    
    /// @notice 创建新的投票合约（标准模式）
    /// @param proposalNames 提案名称数组（bytes32格式）
    /// @param description 投票描述
    /// @param _startTime 投票开始时间
    /// @param _endTime 投票结束时间
    /// @return 新创建的投票合约地址
    function createBallot(
        bytes32[] calldata proposalNames, 
        string calldata description,
        uint _startTime,
        uint _endTime
    ) external returns (address) {
        return createBallotWithToken(
            proposalNames,
            description,
            _startTime,
            _endTime,
            Ballot.VotingType.STANDARD,
            address(0),
            address(0)
        );
    }
    
    /// @notice 创建新的投票合约（支持代币投票）
    /// @param proposalNames 提案名称数组（bytes32格式）
    /// @param description 投票描述
    /// @param _startTime 投票开始时间
    /// @param _endTime 投票结束时间
    /// @param _votingType 投票类型
    /// @param _erc20Token ERC20代币地址（ERC20或混合模式时必填）
    /// @param _erc721Token ERC721代币地址（ERC721或混合模式时必填）
    /// @return 新创建的投票合约地址
    function createBallotWithToken(
        bytes32[] calldata proposalNames, 
        string calldata description,
        uint _startTime,
        uint _endTime,
        Ballot.VotingType _votingType,
        address _erc20Token,
        address _erc721Token
    ) public returns (address) {
        require(proposalNames.length >= 2, "At least two proposals required");
        require(bytes(description).length > 0, "Description cannot be empty");
        require(_endTime > _startTime, "End time must be after start time");
        
        // 根据投票类型验证配置
        if (_votingType == Ballot.VotingType.ERC20 || _votingType == Ballot.VotingType.ERC20_ERC721) {
            require(_erc20Token != address(0), "ERC20 token address is required");
        }
        if (_votingType == Ballot.VotingType.ERC721 || _votingType == Ballot.VotingType.ERC20_ERC721) {
            require(_erc721Token != address(0), "ERC721 token address is required");
        }
        
        // 创建新的Ballot合约实例
        Ballot newBallot = new Ballot(
            proposalNames, 
            msg.sender, 
            _startTime, 
            _endTime,
            _votingType,
            _erc20Token,
            _erc721Token
        );
        address newBallotAddress = address(newBallot);
        
        ballots.push(newBallotAddress);
        ballotDescriptions[newBallotAddress] = description;
        ballotCreators[newBallotAddress] = msg.sender;
        ballotVotingTypes[newBallotAddress] = _votingType;
        ballotErc20Tokens[newBallotAddress] = _erc20Token;
        ballotErc721Tokens[newBallotAddress] = _erc721Token;
        
        emit BallotCreated(
            newBallotAddress,
            msg.sender,
            proposalNames.length,
            description,
            _startTime,
            _endTime,
            _votingType,
            _erc20Token,
            _erc721Token
        );
        
        return newBallotAddress;
    }
    
    /// @notice 获取所有创建的投票合约数量
    /// @return 投票合约总数
    function getBallotCount() external view returns (uint256) {
        return ballots.length;
    }
    
    /// @notice 获取指定索引的投票合约地址
    /// @param index 数组索引（从0开始）
    /// @return 投票合约地址
    function getBallot(uint256 index) external view returns (address) {
        require(index < ballots.length, "Index out of bounds");
        return ballots[index];
    }
    
    /// @notice 获取所有投票合约地址
    /// @return 所有投票合约地址数组
    function getAllBallots() external view returns (address[] memory) {
        return ballots;
    }
    
    /// @notice 获取投票的完整信息
    /// @param index 数组索引
    /// @return ballotAddress 投票合约地址
    /// @return description 投票描述
    /// @return creator 创建者地址
    /// @return votingType 投票类型
    /// @return erc20Token ERC20代币地址
    /// @return erc721Token ERC721代币地址
    function getBallotInfo(uint256 index) external view returns (
        address ballotAddress,
        string memory description,
        address creator,
        Ballot.VotingType votingType,
        address erc20Token,
        address erc721Token
    ) {
        require(index < ballots.length, "Index out of bounds");
        address addr = ballots[index];
        return (
            addr, 
            ballotDescriptions[addr], 
            ballotCreators[addr],
            ballotVotingTypes[addr],
            ballotErc20Tokens[addr],
            ballotErc721Tokens[addr]
        );
    }
    
    /// @notice 获取指定投票合约的描述
    /// @param ballotAddress 投票合约地址
    /// @return 投票描述字符串
    function getBallotDescription(address ballotAddress) external view returns (string memory) {
        return ballotDescriptions[ballotAddress];
    }
    
    /// @notice 获取指定投票合约的创建者
    /// @param ballotAddress 投票合约地址
    /// @return 创建者地址
    function getBallotCreator(address ballotAddress) external view returns (address) {
        return ballotCreators[ballotAddress];
    }
    
    /// @notice 获取指定投票合约的投票类型
    /// @param ballotAddress 投票合约地址
    /// @return 投票类型
    function getBallotVotingType(address ballotAddress) external view returns (Ballot.VotingType) {
        return ballotVotingTypes[ballotAddress];
    }
    
    /// @notice 获取指定投票合约的ERC20代币地址
    /// @param ballotAddress 投票合约地址
    /// @return ERC20代币地址
    function getBallotErc20Token(address ballotAddress) external view returns (address) {
        return ballotErc20Tokens[ballotAddress];
    }
    
    /// @notice 获取指定投票合约的ERC721代币地址
    /// @param ballotAddress 投票合约地址
    /// @return ERC721代币地址
    function getBallotErc721Token(address ballotAddress) external view returns (address) {
        return ballotErc721Tokens[ballotAddress];
    }
}
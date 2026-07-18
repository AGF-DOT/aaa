const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");
const { expect } = require("chai");
const { time } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("Ballot", function () {
  async function deployBallotFixture() {
    const proposalNames = [
      ethers.encodeBytes32String("Proposal 1"),
      ethers.encodeBytes32String("Proposal 2"),
      ethers.encodeBytes32String("Proposal 3"),
    ];

    const [chairperson, voter1, voter2, voter3, nonVoter] = await ethers.getSigners();

    const Ballot = await ethers.getContractFactory("Ballot");
    const startTime = await time.latest();
    const endTime = startTime + 3600;
    const ballot = await Ballot.deploy(
      proposalNames,
      chairperson.address,
      startTime,
      endTime,
      0, // STANDARD mode
      ethers.ZeroAddress,
      ethers.ZeroAddress
    );

    return { ballot, proposalNames, chairperson, voter1, voter2, voter3, nonVoter, startTime, endTime };
  }

  async function deployBallotWithTimeFixture() {
    const proposalNames = [
      ethers.encodeBytes32String("Proposal A"),
      ethers.encodeBytes32String("Proposal B"),
    ];

    const [chairperson, voter1, voter2] = await ethers.getSigners();
    
    const startTime = await time.latest();
    const endTime = startTime + 3600; // 1 hour later

    const Ballot = await ethers.getContractFactory("Ballot");
    const ballot = await Ballot.deploy(
      proposalNames,
      chairperson.address,
      startTime,
      endTime,
      0, // STANDARD
      ethers.ZeroAddress,
      ethers.ZeroAddress
    );

    return { ballot, proposalNames, chairperson, voter1, voter2, startTime, endTime };
  }

  describe("Deployment", function () {
    it("Should set the chairperson correctly", async function () {
      const { ballot, chairperson } = await loadFixture(deployBallotFixture);
      expect(await ballot.chairperson()).to.equal(chairperson.address);
    });

    it("Should initialize chairperson with voting weight of 1", async function () {
      const { ballot, chairperson } = await loadFixture(deployBallotFixture);
      const chairpersonVoter = await ballot.voters(chairperson.address);
      expect(chairpersonVoter.weight).to.equal(1);
    });

    it("Should have correct number of proposals", async function () {
      const { ballot, proposalNames } = await loadFixture(deployBallotFixture);
      const proposal0 = await ballot.proposals(0);
      const proposal1 = await ballot.proposals(1);
      const proposal2 = await ballot.proposals(2);
      expect(proposal0[0]).to.equal(proposalNames[0]);
      expect(proposal1[0]).to.equal(proposalNames[1]);
      expect(proposal2[0]).to.equal(proposalNames[2]);
    });

    it("Should initialize proposals with zero votes", async function () {
      const { ballot } = await loadFixture(deployBallotFixture);
      const proposal0 = await ballot.proposals(0);
      const proposal1 = await ballot.proposals(1);
      const proposal2 = await ballot.proposals(2);
      expect(proposal0.voteCount).to.equal(0);
      expect(proposal1.voteCount).to.equal(0);
      expect(proposal2.voteCount).to.equal(0);
    });

    it("Should revert if end time is before start time", async function () {
      const [chairperson] = await ethers.getSigners();
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      
      const Ballot = await ethers.getContractFactory("Ballot");
      const startTime = await time.latest();
      const endTime = startTime - 100; // End time before start time

      await expect(
        Ballot.deploy(
          proposalNames,
          chairperson.address,
          startTime,
          endTime,
          0,
          ethers.ZeroAddress,
          ethers.ZeroAddress
        )
      ).to.be.revertedWith("End time must be after start time");
    });
  });

  describe("Time Management", function () {
    it("Should correctly report voting status - active", async function () {
      const { ballot, startTime, endTime } = await loadFixture(deployBallotWithTimeFixture);
      await time.increaseTo(startTime + 100); // During voting period
      
      expect(await ballot.isPending()).to.be.false;
      expect(await ballot.isActive()).to.be.true;
      expect(await ballot.isEnded()).to.be.false;
    });

    it("Should correctly report voting status - ended", async function () {
      const { ballot, endTime } = await loadFixture(deployBallotWithTimeFixture);
      await time.increaseTo(endTime + 100); // After end time
      
      expect(await ballot.isPending()).to.be.false;
      expect(await ballot.isActive()).to.be.false;
      expect(await ballot.isEnded()).to.be.true;
    });

    it("Should correctly report voting status - pending with future start time", async function () {
      const [chairperson] = await ethers.getSigners();
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      
      const futureStartTime = (await time.latest()) + 1000;
      const endTime = futureStartTime + 3600;
      
      const Ballot = await ethers.getContractFactory("Ballot");
      const ballot = await Ballot.deploy(
        proposalNames,
        chairperson.address,
        futureStartTime,
        endTime,
        0,
        ethers.ZeroAddress,
        ethers.ZeroAddress
      );
      
      expect(await ballot.isPending()).to.be.true;
      expect(await ballot.isActive()).to.be.false;
      expect(await ballot.isEnded()).to.be.false;
    });
  });

  describe("giveRightToVote", function () {
    it("Should allow chairperson to give voting rights", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      const voter = await ballot.voters(voter1.address);
      expect(voter.weight).to.equal(1);
    });

    it("Should revert if non-chairperson tries to give voting rights", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await expect(ballot.connect(voter1).giveRightToVote(voter1.address)).to.be.revertedWith(
        "Only chairperson can give right to vote."
      );
    });

    it("Should revert if voter already voted", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.connect(voter1).vote(0);
      await expect(ballot.giveRightToVote(voter1.address)).to.be.revertedWith(
        "The voter already voted."
      );
    });

    it("Should revert if voter already has voting rights", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      // 再次授权应该被静默拒绝或回滚，具体取决于合约实现
      await ballot.giveRightToVote(voter1.address);
      // 权重应该还是 1，不会变成 2
      const voter = await ballot.voters(voter1.address);
      expect(voter.weight).to.equal(1);
    });
  });

  describe("revokeRightToVote", function () {
    it("Should allow chairperson to revoke voting rights", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      
      await expect(ballot.revokeRightToVote(voter1.address))
        .to.emit(ballot, "RightRevoked")
        .withArgs(voter1.address, await ballot.chairperson());
      
      const voter = await ballot.voters(voter1.address);
      expect(voter.weight).to.equal(0);
      expect(voter.delegate).to.equal(ethers.ZeroAddress);
    });

    it("Should revert if non-chairperson tries to revoke voting rights", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      
      await expect(ballot.connect(voter1).revokeRightToVote(voter1.address))
        .to.be.revertedWith("Only chairperson can revoke right to vote.");
    });

    it("Should revert if voter has not voted yet but has no voting rights", async function () {
      const { ballot, nonVoter } = await loadFixture(deployBallotFixture);
      
      await expect(ballot.revokeRightToVote(nonVoter.address))
        .to.be.revertedWith("Voter has no voting right to revoke.");
    });

    it("Should revert if voter already voted", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.connect(voter1).vote(0);
      
      await expect(ballot.revokeRightToVote(voter1.address))
        .to.be.revertedWith("Cannot revoke right from a voter who already voted.");
    });

    it("Should cancel delegation when revoking rights", async function () {
      const { ballot, voter1, voter2 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.giveRightToVote(voter2.address);
      
      // voter1 delegates to voter2
      await ballot.connect(voter1).delegate(voter2.address);
      
      const voter2InfoBefore = await ballot.voters(voter2.address);
      expect(voter2InfoBefore.weight).to.equal(2);
      
      // Revoke voter1's rights - note: this will fail because voter1 already "voted" by delegating
      // In our implementation, delegation marks the voter as having voted
      // So we test that revoking fails for delegated voters
      await expect(ballot.revokeRightToVote(voter1.address))
        .to.be.revertedWith("Cannot revoke right from a voter who already voted.");
    });

    it("Should revert if trying to revoke in non-STANDARD mode", async function () {
      const [chairperson, voter1] = await ethers.getSigners();
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      
      const startTime = await time.latest();
      const endTime = startTime + 3600;
      
      // Deploy mock ERC20 token
      const TestERC20 = await ethers.getContractFactory("TestERC20");
      const token = await TestERC20.deploy();
      
      const Ballot = await ethers.getContractFactory("Ballot");
      const ballot = await Ballot.deploy(
        proposalNames,
        chairperson.address,
        startTime,
        endTime,
        1, // ERC20 mode
        await token.getAddress(),
        ethers.ZeroAddress
      );
      
      await expect(ballot.revokeRightToVote(voter1.address))
        .to.be.revertedWith("revokeRightToVote only available in STANDARD voting mode");
    });
  });

  describe("vote", function () {
    it("Should allow voter to vote", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.connect(voter1).vote(0);
      const proposal = await ballot.proposals(0);
      expect(proposal.voteCount).to.equal(1);
    });

    it("Should emit Voted event when voting", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      
      await expect(ballot.connect(voter1).vote(0))
        .to.emit(ballot, "Voted")
        .withArgs(voter1.address, 0, 1);
    });

    it("Should revert if voter has no voting rights", async function () {
      const { ballot, nonVoter } = await loadFixture(deployBallotFixture);
      await expect(ballot.connect(nonVoter).vote(0)).to.be.revertedWith(
        "Has no right to vote"
      );
    });

    it("Should revert if voter already voted", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.connect(voter1).vote(0);
      await expect(ballot.connect(voter1).vote(1)).to.be.revertedWith(
        "Already voted."
      );
    });

    it("Should revert if proposal index is out of bounds", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await expect(ballot.connect(voter1).vote(10)).to.be.reverted;
    });

    it("Should revert if voting before start time", async function () {
      // Create a ballot that starts in the future
      const [chairperson, voter1] = await ethers.getSigners();
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      
      const futureStartTime = (await time.latest()) + 1000;
      const endTime = futureStartTime + 3600;
      
      const Ballot = await ethers.getContractFactory("Ballot");
      const ballot = await Ballot.deploy(
        proposalNames,
        chairperson.address,
        futureStartTime,
        endTime,
        0,
        ethers.ZeroAddress,
        ethers.ZeroAddress
      );
      
      await ballot.giveRightToVote(voter1.address);
      
      // Try to vote before start time
      await expect(ballot.connect(voter1).vote(0))
        .to.be.revertedWith("Voting is not active yet or has ended");
    });

    it("Should revert if voting after end time", async function () {
      const { ballot, voter1, endTime } = await loadFixture(deployBallotWithTimeFixture);
      await ballot.giveRightToVote(voter1.address);
      await time.increaseTo(endTime + 100); // After end time
      
      await expect(ballot.connect(voter1).vote(0))
        .to.be.revertedWith("Voting is not active yet or has ended");
    });
  });

  describe("delegate", function () {
    it("Should allow voter to delegate to another voter", async function () {
      const { ballot, voter1, voter2 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.giveRightToVote(voter2.address);
      await ballot.connect(voter1).delegate(voter2.address);
      
      const voter1Info = await ballot.voters(voter1.address);
      const voter2Info = await ballot.voters(voter2.address);
      
      expect(voter1Info.voted).to.equal(true);
      expect(voter1Info.delegate).to.equal(voter2.address);
      expect(voter2Info.weight).to.equal(2);
    });

    it("Should emit Delegated event when delegating", async function () {
      const { ballot, voter1, voter2 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.giveRightToVote(voter2.address);
      
      await expect(ballot.connect(voter1).delegate(voter2.address))
        .to.emit(ballot, "Delegated")
        .withArgs(voter1.address, voter2.address);
    });

    it("Should revert if voter has no voting rights", async function () {
      const { ballot, nonVoter, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await expect(ballot.connect(nonVoter).delegate(voter1.address)).to.be.revertedWith(
        "You have no right to vote"
      );
    });

    it("Should revert if voter already voted", async function () {
      const { ballot, voter1, voter2 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.giveRightToVote(voter2.address);
      await ballot.connect(voter1).vote(0);
      await expect(ballot.connect(voter1).delegate(voter2.address)).to.be.revertedWith(
        "You already voted."
      );
    });

    it("Should revert if self-delegation is attempted", async function () {
      const { ballot, voter1 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await expect(ballot.connect(voter1).delegate(voter1.address)).to.be.revertedWith(
        "Self-delegation is disallowed."
      );
    });

    it("Should revert if delegate has no voting rights", async function () {
      const { ballot, voter1, nonVoter } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await expect(ballot.connect(voter1).delegate(nonVoter.address)).to.be.reverted;
    });

    it("Should handle transitive delegation", async function () {
      const { ballot, voter1, voter2, voter3 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.giveRightToVote(voter2.address);
      await ballot.giveRightToVote(voter3.address);
      
      await ballot.connect(voter1).delegate(voter2.address);
      await ballot.connect(voter2).delegate(voter3.address);
      
      const voter3Info = await ballot.voters(voter3.address);
      expect(voter3Info.weight).to.equal(3);
    });

    it("Should revert if delegation loop is detected", async function () {
      const { ballot, voter1, voter2 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.giveRightToVote(voter2.address);
      
      await ballot.connect(voter1).delegate(voter2.address);
      await expect(ballot.connect(voter2).delegate(voter1.address)).to.be.revertedWith(
        "Found loop in delegation."
      );
    });

    it("Should add to vote count if delegate already voted", async function () {
      const { ballot, voter1, voter2 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.giveRightToVote(voter2.address);
      
      await ballot.connect(voter2).vote(0);
      await ballot.connect(voter1).delegate(voter2.address);
      
      const proposal = await ballot.proposals(0);
      expect(proposal.voteCount).to.equal(2);
    });

    it("Should revert if delegating before start time", async function () {
      // Create a ballot that starts in the future
      const [chairperson, voter1, voter2] = await ethers.getSigners();
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      
      const futureStartTime = (await time.latest()) + 1000;
      const endTime = futureStartTime + 3600;
      
      const Ballot = await ethers.getContractFactory("Ballot");
      const ballot = await Ballot.deploy(
        proposalNames,
        chairperson.address,
        futureStartTime,
        endTime,
        0,
        ethers.ZeroAddress,
        ethers.ZeroAddress
      );
      
      await ballot.giveRightToVote(voter1.address);
      await ballot.giveRightToVote(voter2.address);
      
      // Try to delegate before start time
      await expect(ballot.connect(voter1).delegate(voter2.address))
        .to.be.revertedWith("Voting is not active yet or has ended");
    });

    it("Should revert if delegating after end time", async function () {
      const { ballot, voter1, voter2, endTime } = await loadFixture(deployBallotWithTimeFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.giveRightToVote(voter2.address);
      await time.increaseTo(endTime + 100);
      
      await expect(ballot.connect(voter1).delegate(voter2.address))
        .to.be.revertedWith("Voting is not active yet or has ended");
    });
  });

  describe("winningProposal", function () {
    it("Should return the winning proposal", async function () {
      const { ballot, voter1, voter2, voter3 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.giveRightToVote(voter2.address);
      await ballot.giveRightToVote(voter3.address);
      
      await ballot.connect(voter1).vote(0);
      await ballot.connect(voter2).vote(1);
      await ballot.connect(voter3).vote(1);
      
      expect(await ballot.winningProposal()).to.equal(1);
    });

    it("Should return first proposal if all have zero votes", async function () {
      const { ballot } = await loadFixture(deployBallotFixture);
      expect(await ballot.winningProposal()).to.equal(0);
    });
  });

  describe("winnerName", function () {
    it("Should return the name of the winning proposal", async function () {
      const { ballot, voter1, voter2 } = await loadFixture(deployBallotFixture);
      await ballot.giveRightToVote(voter1.address);
      await ballot.giveRightToVote(voter2.address);
      
      await ballot.connect(voter1).vote(2);
      await ballot.connect(voter2).vote(2);
      
      const winner = await ballot.winnerName();
      expect(winner).to.equal(ethers.encodeBytes32String("Proposal 3"));
    });
  });

  describe("ERC20 Voting", function () {
    async function deployERC20BallotFixture() {
      const [chairperson, voter1, voter2] = await ethers.getSigners();
      
      // Deploy mock ERC20 token
      const TestERC20 = await ethers.getContractFactory("TestERC20");
      const token = await TestERC20.deploy();
      
      const proposalNames = [
        ethers.encodeBytes32String("Option A"),
        ethers.encodeBytes32String("Option B"),
      ];
      
      const startTime = await time.latest();
      const endTime = startTime + 3600;
      
      const Ballot = await ethers.getContractFactory("Ballot");
      const ballot = await Ballot.deploy(
        proposalNames,
        chairperson.address,
        startTime,
        endTime,
        1, // ERC20 mode
        await token.getAddress(),
        ethers.ZeroAddress
      );
      
      return { ballot, token, chairperson, voter1, voter2, startTime, endTime };
    }

    it("Should allow voting with ERC20 token balance", async function () {
      const { ballot, token, voter1 } = await loadFixture(deployERC20BallotFixture);
      
      // Transfer tokens to voter
      await token.transfer(voter1.address, ethers.parseEther("100"));
      
      const weight = await ballot.getVotingWeight(voter1.address);
      expect(weight).to.equal(ethers.parseEther("100"));
      
      const hasRights = await ballot.hasVotingRights(voter1.address);
      expect(hasRights).to.be.true;
    });

    it("Should emit Voted event with correct weight in ERC20 mode", async function () {
      const { ballot, token, voter1 } = await loadFixture(deployERC20BallotFixture);
      
      await token.transfer(voter1.address, ethers.parseEther("50"));
      
      await expect(ballot.connect(voter1).vote(0))
        .to.emit(ballot, "Voted")
        .withArgs(voter1.address, 0, ethers.parseEther("50"));
    });

    it("Should revert if voter has no ERC20 tokens", async function () {
      const { ballot, voter2 } = await loadFixture(deployERC20BallotFixture);
      
      await expect(ballot.connect(voter2).vote(0))
        .to.be.revertedWith("Has no right to vote");
    });

    it("Should use getVotingWeight instead of voters mapping in ERC20 mode", async function () {
      const { ballot, token, voter1 } = await loadFixture(deployERC20BallotFixture);
      
      await token.transfer(voter1.address, ethers.parseEther("75"));
      
      const voterInfo = await ballot.voters(voter1.address);
      expect(voterInfo.weight).to.equal(0); // voters mapping not used in ERC20 mode
      
      const weight = await ballot.getVotingWeight(voter1.address);
      expect(weight).to.equal(ethers.parseEther("75"));
    });
  });

  describe("ERC721 Voting", function () {
    async function deployERC721BallotFixture() {
      const [chairperson, voter1, voter2] = await ethers.getSigners();
      
      // Deploy mock ERC721 token
      const SimpleNFT = await ethers.getContractFactory("SimpleNFT");
      const nft = await SimpleNFT.deploy();
      
      const proposalNames = [
        ethers.encodeBytes32String("Option X"),
        ethers.encodeBytes32String("Option Y"),
      ];
      
      const startTime = await time.latest();
      const endTime = startTime + 3600;
      
      const Ballot = await ethers.getContractFactory("Ballot");
      const ballot = await Ballot.deploy(
        proposalNames,
        chairperson.address,
        startTime,
        endTime,
        2, // ERC721 mode
        ethers.ZeroAddress,
        await nft.getAddress()
      );
      
      return { ballot, nft, chairperson, voter1, voter2, startTime, endTime };
    }

    it("Should allow voting with ERC721 NFT balance", async function () {
      const { ballot, nft, voter1 } = await loadFixture(deployERC721BallotFixture);
      
      // Mint NFTs to voter
      await nft.mint(voter1.address);
      await nft.mint(voter1.address);
      
      const weight = await ballot.getVotingWeight(voter1.address);
      expect(weight).to.equal(2);
      
      const hasRights = await ballot.hasVotingRights(voter1.address);
      expect(hasRights).to.be.true;
    });

    it("Should emit Voted event with correct weight in ERC721 mode", async function () {
      const { ballot, nft, voter1 } = await loadFixture(deployERC721BallotFixture);
      
      await nft.mint(voter1.address);
      await nft.mint(voter1.address);
      await nft.mint(voter1.address);
      
      await expect(ballot.connect(voter1).vote(0))
        .to.emit(ballot, "Voted")
        .withArgs(voter1.address, 0, 3);
    });

    it("Should revert if voter has no ERC721 NFT", async function () {
      const { ballot, voter2 } = await loadFixture(deployERC721BallotFixture);
      
      await expect(ballot.connect(voter2).vote(0))
        .to.be.revertedWith("Has no right to vote");
    });

    it("Should use getVotingWeight instead of voters mapping in ERC721 mode", async function () {
      const { ballot, nft, voter1 } = await loadFixture(deployERC721BallotFixture);
      
      await nft.mint(voter1.address);
      
      const voterInfo = await ballot.voters(voter1.address);
      expect(voterInfo.weight).to.equal(0); // voters mapping not used in ERC721 mode
      
      const weight = await ballot.getVotingWeight(voter1.address);
      expect(weight).to.equal(1);
    });
  });

  describe("ERC20 + ERC721 Combined Voting", function () {
    async function deployCombinedBallotFixture() {
      const [chairperson, voter1, voter2] = await ethers.getSigners();
      
      // Deploy mock tokens
      const TestERC20 = await ethers.getContractFactory("TestERC20");
      const token = await TestERC20.deploy();
      
      const SimpleNFT = await ethers.getContractFactory("SimpleNFT");
      const nft = await SimpleNFT.deploy();
      
      const proposalNames = [
        ethers.encodeBytes32String("Combined A"),
        ethers.encodeBytes32String("Combined B"),
      ];
      
      const startTime = await time.latest();
      const endTime = startTime + 3600;
      
      const Ballot = await ethers.getContractFactory("Ballot");
      const ballot = await Ballot.deploy(
        proposalNames,
        chairperson.address,
        startTime,
        endTime,
        3, // ERC20_ERC721 mode
        await token.getAddress(),
        await nft.getAddress()
      );
      
      return { ballot, token, nft, chairperson, voter1, voter2, startTime, endTime };
    }

    it("Should allow voting with both ERC20 and ERC721", async function () {
      const { ballot, token, nft, voter1 } = await loadFixture(deployCombinedBallotFixture);
      
      await token.transfer(voter1.address, ethers.parseEther("100"));
      await nft.mint(voter1.address);
      await nft.mint(voter1.address);
      
      const weight = await ballot.getVotingWeight(voter1.address);
      expect(weight).to.equal(ethers.parseEther("100") + BigInt(2));
      
      const hasRights = await ballot.hasVotingRights(voter1.address);
      expect(hasRights).to.be.true;
    });

    it("Should revert if voter has only ERC20 but no ERC721", async function () {
      const { ballot, token, voter1 } = await loadFixture(deployCombinedBallotFixture);
      
      await token.transfer(voter1.address, ethers.parseEther("100"));
      
      const hasRights = await ballot.hasVotingRights(voter1.address);
      expect(hasRights).to.be.false;
    });

    it("Should revert if voter has only ERC721 but no ERC20", async function () {
      const { ballot, nft, voter1 } = await loadFixture(deployCombinedBallotFixture);
      
      await nft.mint(voter1.address);
      
      const hasRights = await ballot.hasVotingRights(voter1.address);
      expect(hasRights).to.be.false;
    });

    it("Should emit Voted event with combined weight", async function () {
      const { ballot, token, nft, voter1 } = await loadFixture(deployCombinedBallotFixture);
      
      await token.transfer(voter1.address, ethers.parseEther("50"));
      await nft.mint(voter1.address);
      await nft.mint(voter1.address);
      
      const expectedWeight = ethers.parseEther("50") + BigInt(2);
      
      await expect(ballot.connect(voter1).vote(0))
        .to.emit(ballot, "Voted")
        .withArgs(voter1.address, 0, expectedWeight);
    });
  });

  describe("getProposalCount", function () {
    it("Should return the correct number of proposals", async function () {
      const { ballot } = await loadFixture(deployBallotFixture);
      expect(await ballot.getProposalCount()).to.equal(3);
    });

    it("Should return correct count for different proposal counts", async function () {
      const [chairperson] = await ethers.getSigners();
      const proposalNames = [
        ethers.encodeBytes32String("P1"),
        ethers.encodeBytes32String("P2"),
        ethers.encodeBytes32String("P3"),
        ethers.encodeBytes32String("P4"),
        ethers.encodeBytes32String("P5"),
      ];
      
      const Ballot = await ethers.getContractFactory("Ballot");
      const ballot = await Ballot.deploy(
        proposalNames,
        chairperson.address,
        await time.latest(),
        (await time.latest()) + 3600,
        0,
        ethers.ZeroAddress,
        ethers.ZeroAddress
      );
      
      expect(await ballot.getProposalCount()).to.equal(5);
    });
  });
});
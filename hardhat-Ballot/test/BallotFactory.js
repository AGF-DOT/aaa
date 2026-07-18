const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");
const { expect } = require("chai");

describe("BallotFactory", function () {
  async function deployBallotFactoryFixture() {
    const [owner, user1, user2, user3] = await ethers.getSigners();
    const BallotFactory = await ethers.getContractFactory("BallotFactory");
    const factory = await BallotFactory.deploy();

    return { factory, owner, user1, user2, user3 };
  }

  async function createBallotAndReturnAddress(factory, user, proposalNames, description) {
    const startTime = Math.floor(Date.now() / 1000);
    const endTime = startTime + 3600;
    
    const tx = await factory.connect(user).createBallot(
      proposalNames, 
      description,
      startTime,
      endTime
    );
    const receipt = await tx.wait();
    // Find the BallotCreated event
    const ballotCreatedEvent = receipt.logs.find(log => 
      log.fragment && log.fragment.name === 'BallotCreated'
    );
    const ballotAddress = ballotCreatedEvent.args.ballotAddress;
    return ballotAddress;
  }

  describe("Deployment", function () {
    it("Should set the owner correctly", async function () {
      const { factory, owner } = await loadFixture(deployBallotFactoryFixture);
      expect(await factory.owner()).to.equal(owner.address);
    });

    it("Should start with zero ballots", async function () {
      const { factory } = await loadFixture(deployBallotFactoryFixture);
      expect(await factory.getBallotCount()).to.equal(0);
    });
  });

  describe("createBallot", function () {
    it("Should create a new ballot successfully", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      const description = "First voting session";
      const startTime = Math.floor(Date.now() / 1000);
      const endTime = startTime + 3600;

      await expect(factory.connect(user1).createBallot(proposalNames, description, startTime, endTime))
        .to.emit(factory, "BallotCreated");
    });

    it("Should store the ballot address", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      const description = "Test voting";

      const ballotAddress = await createBallotAndReturnAddress(
        factory,
        user1,
        proposalNames,
        description
      );

      expect(await factory.getBallotCount()).to.equal(1);
      expect(await factory.getBallot(0)).to.equal(ballotAddress);
    });

    it("Should store the ballot description", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      const description = "Test voting";

      const ballotAddress = await createBallotAndReturnAddress(
        factory,
        user1,
        proposalNames,
        description
      );

      expect(await factory.getBallotDescription(ballotAddress)).to.equal(description);
    });

    it("Should store the ballot creator", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      const description = "Test voting";

      const ballotAddress = await createBallotAndReturnAddress(
        factory,
        user1,
        proposalNames,
        description
      );

      expect(await factory.getBallotCreator(ballotAddress)).to.equal(user1.address);
    });

    it("Should revert if less than two proposals", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);
      const proposalNames = [ethers.encodeBytes32String("Only One")];
      const description = "Invalid voting";
      const startTime = Math.floor(Date.now() / 1000);
      const endTime = startTime + 3600;

      await expect(
        factory.connect(user1).createBallot(proposalNames, description, startTime, endTime)
      ).to.be.revertedWith("At least two proposals required");
    });

    it("Should revert if description is empty", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      const startTime = Math.floor(Date.now() / 1000);
      const endTime = startTime + 3600;

      await expect(
        factory.connect(user1).createBallot(proposalNames, "", startTime, endTime)
      ).to.be.revertedWith("Description cannot be empty");
    });

    it("Should allow creating multiple ballots", async function () {
      const { factory, user1, user2 } = await loadFixture(deployBallotFactoryFixture);

      const proposalNames1 = [
        ethers.encodeBytes32String("A"),
        ethers.encodeBytes32String("B"),
      ];
      const startTime1 = Math.floor(Date.now() / 1000);
      const endTime1 = startTime1 + 3600;
      await factory.connect(user1).createBallot(proposalNames1, "First ballot", startTime1, endTime1);

      const proposalNames2 = [
        ethers.encodeBytes32String("C"),
        ethers.encodeBytes32String("D"),
      ];
      const startTime2 = Math.floor(Date.now() / 1000);
      const endTime2 = startTime2 + 3600;
      await factory.connect(user2).createBallot(proposalNames2, "Second ballot", startTime2, endTime2);

      expect(await factory.getBallotCount()).to.equal(2);
    });
  });

  describe("getBallot", function () {
    it("Should return correct ballot address by index", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      const description = "Test voting";

      const ballotAddress = await createBallotAndReturnAddress(
        factory,
        user1,
        proposalNames,
        description
      );

      expect(await factory.getBallot(0)).to.equal(ballotAddress);
    });

    it("Should revert if index is out of bounds", async function () {
      const { factory } = await loadFixture(deployBallotFactoryFixture);
      await expect(factory.getBallot(0)).to.be.revertedWith("Index out of bounds");
    });
  });

  describe("getAllBallots", function () {
    it("Should return all ballot addresses", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);

      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];

      const ballot1 = await createBallotAndReturnAddress(
        factory,
        user1,
        proposalNames,
        "Ballot 1"
      );

      const ballot2 = await createBallotAndReturnAddress(
        factory,
        user1,
        proposalNames,
        "Ballot 2"
      );

      const allBallots = await factory.getAllBallots();
      expect(allBallots).to.have.lengthOf(2);
      expect(allBallots[0]).to.equal(ballot1);
      expect(allBallots[1]).to.equal(ballot2);
    });

    it("Should return empty array when no ballots created", async function () {
      const { factory } = await loadFixture(deployBallotFactoryFixture);
      const allBallots = await factory.getAllBallots();
      expect(allBallots).to.have.lengthOf(0);
    });
  });

  describe("getBallotInfo", function () {
    it("Should return complete ballot info", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      const description = "Test voting";

      const ballotAddress = await createBallotAndReturnAddress(
        factory,
        user1,
        proposalNames,
        description
      );

      const info = await factory.getBallotInfo(0);
      expect(info.ballotAddress).to.equal(ballotAddress);
      expect(info.description).to.equal(description);
      expect(info.creator).to.equal(user1.address);
    });

    it("Should revert if index is out of bounds", async function () {
      const { factory } = await loadFixture(deployBallotFactoryFixture);
      await expect(factory.getBallotInfo(0)).to.be.revertedWith("Index out of bounds");
    });
  });

  describe("getBallotDescription", function () {
    it("Should return correct description", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      const description = "Test voting";

      const ballotAddress = await createBallotAndReturnAddress(
        factory,
        user1,
        proposalNames,
        description
      );

      expect(await factory.getBallotDescription(ballotAddress)).to.equal(description);
    });
  });

  describe("getBallotCreator", function () {
    it("Should return correct creator", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);
      const proposalNames = [
        ethers.encodeBytes32String("Proposal 1"),
        ethers.encodeBytes32String("Proposal 2"),
      ];
      const description = "Test voting";

      const ballotAddress = await createBallotAndReturnAddress(
        factory,
        user1,
        proposalNames,
        description
      );

      expect(await factory.getBallotCreator(ballotAddress)).to.equal(user1.address);
    });

    it("Should return zero address for non-existent ballot", async function () {
      const { factory } = await loadFixture(deployBallotFactoryFixture);
      const randomAddress = ethers.ZeroAddress;
      expect(await factory.getBallotCreator(randomAddress)).to.equal(ethers.ZeroAddress);
    });
  });

  describe("Created Ballot Integration", function () {
    it("Should create a valid Ballot contract", async function () {
      const { factory, user1 } = await loadFixture(deployBallotFactoryFixture);
      const proposalNames = [
        ethers.encodeBytes32String("Option X"),
        ethers.encodeBytes32String("Option Y"),
      ];
      const description = "Integration test ballot";

      const ballotAddress = await createBallotAndReturnAddress(
        factory,
        user1,
        proposalNames,
        description
      );

      const Ballot = await ethers.getContractFactory("Ballot");
      const ballot = Ballot.attach(ballotAddress);

      expect(await ballot.chairperson()).to.equal(user1.address);
      const proposal0 = await ballot.proposals(0);
      expect(proposal0.name).to.equal(proposalNames[0]);
    });
  });

  describe("BallotFactory Token Getters", function () {
    async function deployFactoryWithTokensFixture() {
      const [owner, user1] = await ethers.getSigners();
      
      const BallotFactory = await ethers.getContractFactory("BallotFactory");
      const factory = await BallotFactory.deploy();
      
      const TestERC20 = await ethers.getContractFactory("TestERC20");
      const erc20Token = await TestERC20.deploy();
      
      const TestNFT = await ethers.getContractFactory("TestNFT");
      const erc721Token = await TestNFT.deploy();
      
      return { factory, owner, user1, erc20Token, erc721Token };
    }

    it("Should return correct voting type for standard ballot", async function () {
      const { factory, user1 } = await loadFixture(deployFactoryWithTokensFixture);
      const proposalNames = [
        ethers.encodeBytes32String("A"),
        ethers.encodeBytes32String("B"),
      ];
      const startTime = Math.floor(Date.now() / 1000);
      const endTime = startTime + 3600;
      
      const tx = await factory.connect(user1).createBallotWithToken(
        proposalNames, 
        "Standard ballot",
        startTime,
        endTime,
        0,
        ethers.ZeroAddress,
        ethers.ZeroAddress
      );
      const receipt = await tx.wait();
      const ballotCreatedEvent = receipt.logs.find(log => 
        log.fragment && log.fragment.name === 'BallotCreated'
      );
      const ballotAddress = ballotCreatedEvent.args.ballotAddress;
      
      expect(await factory.getBallotVotingType(ballotAddress)).to.equal(0);
    });

    it("Should return correct voting type for ERC20 ballot", async function () {
      const { factory, user1, erc20Token } = await loadFixture(deployFactoryWithTokensFixture);
      const proposalNames = [
        ethers.encodeBytes32String("A"),
        ethers.encodeBytes32String("B"),
      ];
      const startTime = Math.floor(Date.now() / 1000);
      const endTime = startTime + 3600;
      
      const tx = await factory.connect(user1).createBallotWithToken(
        proposalNames, 
        "ERC20 ballot",
        startTime,
        endTime,
        1,
        await erc20Token.getAddress(),
        ethers.ZeroAddress
      );
      const receipt = await tx.wait();
      const ballotCreatedEvent = receipt.logs.find(log => 
        log.fragment && log.fragment.name === 'BallotCreated'
      );
      const ballotAddress = ballotCreatedEvent.args.ballotAddress;
      
      expect(await factory.getBallotVotingType(ballotAddress)).to.equal(1);
      expect(await factory.getBallotErc20Token(ballotAddress)).to.equal(await erc20Token.getAddress());
      expect(await factory.getBallotErc721Token(ballotAddress)).to.equal(ethers.ZeroAddress);
    });

    it("Should return correct voting type for ERC721 ballot", async function () {
      const { factory, user1, erc721Token } = await loadFixture(deployFactoryWithTokensFixture);
      const proposalNames = [
        ethers.encodeBytes32String("A"),
        ethers.encodeBytes32String("B"),
      ];
      const startTime = Math.floor(Date.now() / 1000);
      const endTime = startTime + 3600;
      
      const tx = await factory.connect(user1).createBallotWithToken(
        proposalNames, 
        "ERC721 ballot",
        startTime,
        endTime,
        2,
        ethers.ZeroAddress,
        await erc721Token.getAddress()
      );
      const receipt = await tx.wait();
      const ballotCreatedEvent = receipt.logs.find(log => 
        log.fragment && log.fragment.name === 'BallotCreated'
      );
      const ballotAddress = ballotCreatedEvent.args.ballotAddress;
      
      expect(await factory.getBallotVotingType(ballotAddress)).to.equal(2);
      expect(await factory.getBallotErc20Token(ballotAddress)).to.equal(ethers.ZeroAddress);
      expect(await factory.getBallotErc721Token(ballotAddress)).to.equal(await erc721Token.getAddress());
    });

    it("Should return correct voting type for combined ERC20+ERC721 ballot", async function () {
      const { factory, user1, erc20Token, erc721Token } = await loadFixture(deployFactoryWithTokensFixture);
      const proposalNames = [
        ethers.encodeBytes32String("A"),
        ethers.encodeBytes32String("B"),
      ];
      const startTime = Math.floor(Date.now() / 1000);
      const endTime = startTime + 3600;
      
      const tx = await factory.connect(user1).createBallotWithToken(
        proposalNames, 
        "Combined ballot",
        startTime,
        endTime,
        3,
        await erc20Token.getAddress(),
        await erc721Token.getAddress()
      );
      const receipt = await tx.wait();
      const ballotCreatedEvent = receipt.logs.find(log => 
        log.fragment && log.fragment.name === 'BallotCreated'
      );
      const ballotAddress = ballotCreatedEvent.args.ballotAddress;
      
      expect(await factory.getBallotVotingType(ballotAddress)).to.equal(3);
      expect(await factory.getBallotErc20Token(ballotAddress)).to.equal(await erc20Token.getAddress());
      expect(await factory.getBallotErc721Token(ballotAddress)).to.equal(await erc721Token.getAddress());
    });
  });
});
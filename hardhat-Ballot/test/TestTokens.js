const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");
const { expect } = require("chai");

describe("Test Tokens", function () {
  describe("TestERC20", function () {
    async function deployTestERC20Fixture() {
      const [owner, user1, user2] = await ethers.getSigners();
      const TestERC20 = await ethers.getContractFactory("TestERC20");
      const token = await TestERC20.deploy();
      return { token, owner, user1, user2 };
    }

    it("Should deploy with correct name and symbol", async function () {
      const { token } = await loadFixture(deployTestERC20Fixture);
      expect(await token.name()).to.equal("TestToken");
      expect(await token.symbol()).to.equal("TT");
    });

    it("Should mint initial supply to owner", async function () {
      const { token, owner } = await loadFixture(deployTestERC20Fixture);
      const initialSupply = ethers.parseEther("10000");
      expect(await token.balanceOf(owner.address)).to.equal(initialSupply);
    });

    it("Should allow minting tokens to another address", async function () {
      const { token, user1 } = await loadFixture(deployTestERC20Fixture);
      const mintAmount = ethers.parseEther("100");
      await token.mint(user1.address, mintAmount);
      expect(await token.balanceOf(user1.address)).to.equal(mintAmount);
    });

    it("Should return correct total supply", async function () {
      const { token, owner } = await loadFixture(deployTestERC20Fixture);
      const initialSupply = ethers.parseEther("10000");
      expect(await token.totalSupply()).to.equal(initialSupply);
    });

    it("Should allow transferring tokens", async function () {
      const { token, owner, user1 } = await loadFixture(deployTestERC20Fixture);
      const transferAmount = ethers.parseEther("100");
      await token.transfer(user1.address, transferAmount);
      expect(await token.balanceOf(user1.address)).to.equal(transferAmount);
      expect(await token.balanceOf(owner.address)).to.equal(ethers.parseEther("9900"));
    });
  });

  describe("SimpleNFT", function () {
    async function deploySimpleNFTFixture() {
      const [owner, user1, user2] = await ethers.getSigners();
      const SimpleNFT = await ethers.getContractFactory("SimpleNFT");
      const nft = await SimpleNFT.deploy();
      return { nft, owner, user1, user2 };
    }

    it("Should deploy with correct name and symbol", async function () {
      const { nft } = await loadFixture(deploySimpleNFTFixture);
      expect(await nft.name()).to.equal("SimpleNFT");
      expect(await nft.symbol()).to.equal("SNFT");
    });

    it("Should mint a single NFT", async function () {
      const { nft, user1 } = await loadFixture(deploySimpleNFTFixture);
      await nft.mint(user1.address);
      expect(await nft.balanceOf(user1.address)).to.equal(1);
      expect(await nft.ownerOf(0)).to.equal(user1.address);
    });

    it("Should mint multiple NFTs with mintBatch", async function () {
      const { nft, user1 } = await loadFixture(deploySimpleNFTFixture);
      const count = 5;
      await nft.mintBatch(user1.address, count);
      expect(await nft.balanceOf(user1.address)).to.equal(count);
    });

    it("Should track token IDs correctly", async function () {
      const { nft, user1, user2 } = await loadFixture(deploySimpleNFTFixture);
      await nft.mint(user1.address); // tokenId 0
      await nft.mint(user2.address); // tokenId 1
      await nft.mint(user1.address); // tokenId 2
      
      expect(await nft.ownerOf(0)).to.equal(user1.address);
      expect(await nft.ownerOf(1)).to.equal(user2.address);
      expect(await nft.ownerOf(2)).to.equal(user1.address);
    });
  });

  describe("TestNFT", function () {
    async function deployTestNFTFixture() {
      const [owner, user1, user2] = await ethers.getSigners();
      const TestNFT = await ethers.getContractFactory("TestNFT");
      const nft = await TestNFT.deploy();
      return { nft, owner, user1, user2 };
    }

    it("Should deploy with correct name and symbol", async function () {
      const { nft } = await loadFixture(deployTestNFTFixture);
      expect(await nft.name()).to.equal("TestNFT");
      expect(await nft.symbol()).to.equal("TNFT");
    });

    it("Should mint a single NFT with mint", async function () {
      const { nft, owner, user1 } = await loadFixture(deployTestNFTFixture);
      await nft.connect(owner).mint(user1.address);
      expect(await nft.balanceOf(user1.address)).to.equal(1);
    });

    it("Should mint a single NFT with safeMint", async function () {
      const { nft, owner, user1 } = await loadFixture(deployTestNFTFixture);
      await nft.connect(owner).safeMint(user1.address);
      expect(await nft.balanceOf(user1.address)).to.equal(1);
    });

    it("Should mint multiple NFTs with mintBatch", async function () {
      const { nft, owner, user1 } = await loadFixture(deployTestNFTFixture);
      const count = 10;
      await nft.connect(owner).mintBatch(user1.address, count);
      expect(await nft.balanceOf(user1.address)).to.equal(count);
    });

    it("Should revert if non-owner tries to mint", async function () {
      const { nft, user1 } = await loadFixture(deployTestNFTFixture);
      await expect(nft.connect(user1).mint(user1.address))
        .to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should revert if non-owner tries to safeMint", async function () {
      const { nft, user1 } = await loadFixture(deployTestNFTFixture);
      await expect(nft.connect(user1).safeMint(user1.address))
        .to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should revert if non-owner tries to mintBatch", async function () {
      const { nft, user1 } = await loadFixture(deployTestNFTFixture);
      await expect(nft.connect(user1).mintBatch(user1.address, 5))
        .to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should allow transferring NFTs", async function () {
      const { nft, owner, user1, user2 } = await loadFixture(deployTestNFTFixture);
      await nft.connect(owner).mint(user1.address);
      await nft.connect(user1).transferFrom(user1.address, user2.address, 0);
      expect(await nft.ownerOf(0)).to.equal(user2.address);
    });
  });
});

const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("部署者地址:", deployer.address);

  // 部署新的 NFT 合约
  const TestNFT = await hre.ethers.getContractFactory("TestNFT");
  const testNFT = await TestNFT.deploy();

  const nftAddress = await testNFT.getAddress();
  console.log("新 NFT 合约地址:", nftAddress);

  // Mint 10 个 NFT
  const tx = await testNFT.mintBatch(deployer.address, 10);
  await tx.wait();

  // 检查余额
  const balance = await testNFT.balanceOf(deployer.address);
  console.log("NFT 余额:", balance.toString());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
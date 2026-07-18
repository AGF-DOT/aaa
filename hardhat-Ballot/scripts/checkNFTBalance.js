const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  
  // NFT 合约地址
  const nftAddress = "0x4Ae58d72061Ef6C1aC7B06560c342048806AB642";
  
  const TestNFT = await hre.ethers.getContractFactory("TestNFT");
  const nft = await TestNFT.attach(nftAddress);
  
  // 检查部署者的 NFT 余额
  const balance = await nft.balanceOf(deployer.address);
  console.log(`部署者地址: ${deployer.address}`);
  console.log(`NFT 余额: ${balance.toString()}`);
  
  // 检查另一个常见测试地址
  const testAddress = "0x0f6cf08523dF44CFa86272d13673Fe89581B5e1e8";
  const testBalance = await nft.balanceOf(testAddress);
  console.log(`\n测试地址 ${testAddress}`);
  console.log(`NFT 余额: ${testBalance.toString()}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
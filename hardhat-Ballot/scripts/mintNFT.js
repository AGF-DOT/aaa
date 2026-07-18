const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("部署者地址:", deployer.address);
  
  // NFT 合约地址（从调试脚本获取）
  const nftAddress = "0xf6a6A2Fa6a2311E15aE69b8632123c2006bDa179";
  
  // 要 mint 的目标地址（你的钱包地址）
  const targetAddress = "0x270c73640915094d57fe1dc4555a9eefb0d391fc";
  
  console.log("NFT 合约地址:", nftAddress);
  console.log("目标地址:", targetAddress);
  console.log("");

  const TestNFT = await hre.ethers.getContractFactory("TestNFT");
  const nft = await TestNFT.attach(nftAddress);

  // Mint 10 个 NFT
  console.log("正在 mint 10 个 NFT...");
  for (let i = 0; i < 10; i++) {
    await nft.mint(targetAddress);
  }

  // 检查余额
  const balance = await nft.balanceOf(targetAddress);
  console.log("");
  console.log("✅ Mint 完成！");
  console.log("钱包 NFT 余额:", balance.toString());
}

main().catch(console.error);
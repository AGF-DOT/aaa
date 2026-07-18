const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  
  // 配置
  const ballotAddress = "0x2bDa480c9C4B9DA52e99AdcBc2f5CD3aD56928B1";
  const nftAddress = "0x8aBD7c05B64E1693e168d6E5eA08C975a5D2c6e6";

  console.log("=".repeat(60));
  console.log("         详细调试脚本");
  console.log("=".repeat(60));
  console.log("钱包地址:", deployer.address);
  console.log("投票合约:", ballotAddress);
  console.log("NFT合约:", nftAddress);
  console.log("");

  // ============ 1. 检查 NFT 合约 ============
  console.log("【1/4】检查 NFT 合约");
  console.log("-".repeat(50));
  try {
    const TestNFT = await hre.ethers.getContractFactory("TestNFT");
    const nft = await TestNFT.attach(nftAddress);
    
    // 检查合约所有者
    const owner = await nft.owner();
    console.log("NFT 合约所有者:", owner);
    console.log("部署者是否是所有者:", owner === deployer.address ? "✅ 是" : "❌ 否");
    
    // 批量 mint NFT
    const mintCount = 10;  // 修改这个数字来设置 mint 数量
    console.log(`\n尝试 mint ${mintCount} 个 NFT...`);
    for (let i = 0; i < mintCount; i++) {
      const tx = await nft.mint(deployer.address);
      await tx.wait();
    }
    console.log(`✅ Mint ${mintCount} 个 NFT 成功！`);
    
    // 检查余额
    const balance = await nft.balanceOf(deployer.address);
    console.log("钱包 NFT 余额:", balance.toString());
    
  } catch (error) {
    console.log("❌ NFT 操作失败:", error.message);
  }
  console.log("");

  // ============ 2. 检查投票合约配置 ============
  console.log("【2/4】检查投票合约配置");
  console.log("-".repeat(50));
  try {
    const Ballot = await hre.ethers.getContractFactory("Ballot");
    const ballot = await Ballot.attach(ballotAddress);
    
    const votingType = await ballot.votingType();
    const erc721Token = await ballot.erc721Token();
    
    console.log("投票类型:", votingType.toString(), "-", 
      votingType.toString() === "0" ? "STANDARD" :
      votingType.toString() === "1" ? "ERC20" :
      votingType.toString() === "2" ? "ERC721" : "ERC20_ERC721");
    console.log("配置的 NFT 地址:", erc721Token);
    console.log("NFT 地址是否匹配:", erc721Token.toLowerCase() === nftAddress.toLowerCase() ? "✅ 匹配" : "❌ 不匹配");
    
  } catch (error) {
    console.log("❌ 投票合约检查失败:", error.message);
  }
  console.log("");

  // ============ 3. 检查投票权 ============
  console.log("【3/4】检查投票权");
  console.log("-".repeat(50));
  try {
    const Ballot = await hre.ethers.getContractFactory("Ballot");
    const ballot = await Ballot.attach(ballotAddress);
    
    const hasRights = await ballot.hasVotingRights(deployer.address);
    const weight = await ballot.getVotingWeight(deployer.address);
    
    console.log("hasVotingRights:", hasRights);
    console.log("getVotingWeight:", weight.toString());
    
  } catch (error) {
    console.log("❌ 投票权检查失败:", error.message);
  }
  console.log("");

  // ============ 4. 手动调用 NFT balanceOf ============
  console.log("【4/4】手动调用 NFT balanceOf");
  console.log("-".repeat(50));
  try {
    const TestNFT = await hre.ethers.getContractFactory("TestNFT");
    const nft = await TestNFT.attach(nftAddress);
    
    const balance = await nft.balanceOf(deployer.address);
    console.log("直接调用 NFT.balanceOf():", balance.toString());
    
    // 检查合约是否正确
    const name = await nft.name();
    const symbol = await nft.symbol();
    console.log("NFT 合约名称:", name);
    console.log("NFT 合约符号:", symbol);
    
  } catch (error) {
    console.log("❌ 手动调用失败:", error.message);
  }
  
  console.log("");
  console.log("=".repeat(60));
}

main().catch(console.error);
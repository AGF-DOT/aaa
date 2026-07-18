const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("部署者地址:", deployer.address);

  // 部署 ERC20 代币合约
  const TestERC20 = await hre.ethers.getContractFactory("TestERC20");
  const testERC20 = await TestERC20.deploy();

  // 等待合约部署完成
  await testERC20.waitForDeployment();

  const erc20Address = await testERC20.getAddress();
  console.log("ERC20 代币合约地址:", erc20Address);

  // 检查余额
  const balance = await testERC20.balanceOf(deployer.address);
  console.log("代币余额:", hre.ethers.formatEther(balance));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
const hre = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("🚀 开始部署匿名薪资比较工具...\n");

  // 获取部署者账户
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 部署账户:", deployer.address);
  console.log("💰 账户余额:", hre.ethers.utils.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH\n");

  // 部署合约
  console.log("📦 正在部署 AnonymousSalaryComparison 合约...");
  const AnonymousSalaryComparison = await hre.ethers.getContractFactory("AnonymousSalaryComparison");
  const contract = await AnonymousSalaryComparison.deploy();

  await contract.deployed();
  const contractAddress = contract.address;

  console.log("✅ 合约部署成功!");
  console.log("📍 合约地址:", contractAddress);
  console.log("\n" + "=".repeat(60));
  console.log("🎉 部署完成!");
  console.log("=".repeat(60));
  console.log("\n📋 部署信息:");
  console.log("  - 网络:", hre.network.name);
  console.log("  - 合约地址:", contractAddress);
  console.log("  - 部署者:", deployer.address);
  console.log("\n💡 下一步:");
  console.log("  1. 在 Etherscan 上验证合约:");
  console.log(`     npx hardhat verify --network ${hre.network.name} ${contractAddress}`);
  console.log("  2. 开始使用合约提交薪资数据");
  console.log("  3. 查看排名和统计信息\n");

  // 保存部署信息到文件
  const deploymentInfo = {
    network: hre.network.name,
    contractAddress: contractAddress,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber(),
  };

  const deploymentsDir = "./deployments";
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  fs.writeFileSync(
    `${deploymentsDir}/${hre.network.name}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log(`📄 部署信息已保存到: ${deploymentsDir}/${hre.network.name}.json\n`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ 部署失败:", error);
    process.exit(1);
  });


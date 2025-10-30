const hre = require("hardhat");
const fs = require("fs");

/**
 * 交互脚本 - 用于与已部署的合约进行交互
 * 使用方法：
 * 1. 提交薪资：npx hardhat run scripts/interact.js --network sepolia
 * 2. 查看排名：修改 ACTION 变量为 "getRanking"
 */

// 配置
const ACTION = "submitSalary"; // 可选: "submitSalary", "getRanking", "getStats"
const INDUSTRY = "Technology";
const POSITION = "Software Engineer";
const SALARY = 100000; // 年薪（美元）

async function main() {
  console.log("🔗 连接到网络:", hre.network.name);

  // 读取部署信息
  const deploymentPath = `./deployments/${hre.network.name}.json`;
  if (!fs.existsSync(deploymentPath)) {
    console.error("❌ 未找到部署信息，请先部署合约");
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  console.log("📍 合约地址:", deployment.contractAddress);

  // 获取合约实例
  const contract = await hre.ethers.getContractAt(
    "AnonymousSalaryComparisonSimple",
    deployment.contractAddress
  );

  const [signer] = await hre.ethers.getSigners();
  console.log("👤 当前账户:", signer.address);
  console.log();

  // 执行操作
  if (ACTION === "submitSalary") {
    await submitSalary(contract, signer);
  } else if (ACTION === "getRanking") {
    await getRanking(contract, signer);
  } else if (ACTION === "getStats") {
    await getStats(contract);
  } else {
    console.error("❌ 未知操作:", ACTION);
  }
}

/**
 * 提交薪资
 */
async function submitSalary(contract, signer) {
  console.log("💼 提交薪资信息...");
  console.log("  - 行业:", INDUSTRY);
  console.log("  - 职位:", POSITION);
  console.log("  - 薪资:", SALARY, "USD/年");
  console.log();

  try {
    // 生成随机盐值
    const salt = hre.ethers.randomBytes(32);

    // 创建薪资哈希
    const salaryHash = hre.ethers.keccak256(
      hre.ethers.solidityPacked(["uint256", "bytes32"], [SALARY, salt])
    );

    console.log("🔐 正在创建薪资哈希...");
    console.log("   盐值:", hre.ethers.hexlify(salt));
    console.log("   哈希:", salaryHash);
    console.log();
    console.log("⚠️  请保存盐值！揭示薪资时需要使用");
    console.log();
    console.log("📤 提交到区块链...");

    const tx = await contract.submitSalary(salaryHash, INDUSTRY, POSITION);
    console.log("⏳ 等待交易确认...");
    console.log("   交易哈希:", tx.hash);

    const receipt = await tx.wait();
    console.log("✅ 薪资提交成功!");
    console.log("   区块号:", receipt.blockNumber);
    console.log("   Gas 消耗:", receipt.gasUsed.toString());
    console.log();

    // 保存盐值到文件
    const fs = require("fs");
    const saltData = {
      address: signer.address,
      salary: SALARY,
      salt: hre.ethers.hexlify(salt),
      salaryHash: salaryHash,
      timestamp: new Date().toISOString()
    };

    fs.writeFileSync(
      `./salt_${signer.address}.json`,
      JSON.stringify(saltData, null, 2)
    );
    console.log("💾 盐值已保存到: salt_" + signer.address + ".json");
    console.log();

    // 获取更新后的统计信息
    const totalSubmissions = await contract.totalSubmissions();
    console.log("📊 当前统计:");
    console.log("   总提交数:", totalSubmissions.toString());
  } catch (error) {
    console.error("❌ 提交失败:", error.message);
  }
}

/**
 * 获取排名
 */
async function getRanking(contract, signer) {
  console.log("📊 查询排名信息...");
  console.log();

  try {
    // 检查用户是否已提交
    const [industry, position, timestamp, exists] = await contract.getUserInfo(signer.address);
    
    if (!exists) {
      console.log("⚠️  您还未提交薪资信息");
      console.log("💡 请先运行提交薪资脚本");
      return;
    }

    console.log("👤 您的信息:");
    console.log("   行业:", industry);
    console.log("   职位:", position);
    console.log("   提交时间:", new Date(Number(timestamp) * 1000).toLocaleString());
    console.log();

    // 请求解密排名
    console.log("🔓 请求解密全局排名...");
    const tx = await contract.requestRankingDecryption(0); // 0 = 全局排名
    console.log("   交易哈希:", tx.hash);
    
    const receipt = await tx.wait();
    console.log("✅ 请求已提交");
    console.log("⏳ 等待 Gateway 解密...");
    console.log("💡 解密结果将通过事件返回，请监听 RankingRevealed 事件");
    
    // 查找事件
    const events = receipt.logs.filter(log => {
      try {
        const parsed = contract.interface.parseLog(log);
        return parsed && parsed.name === "RankingRequested";
      } catch {
        return false;
      }
    });

    if (events.length > 0) {
      const parsed = contract.interface.parseLog(events[0]);
      console.log("   请求 ID:", parsed.args.requestId.toString());
    }
  } catch (error) {
    console.error("❌ 查询失败:", error.message);
  }
}

/**
 * 获取统计信息
 */
async function getStats(contract) {
  console.log("📊 查询统计信息...");
  console.log();

  try {
    const totalSubmissions = await contract.totalSubmissions();
    console.log("📈 全局统计:");
    console.log("   总提交数:", totalSubmissions.toString());
    console.log();

    // 查询特定行业和职位的统计
    const industries = ["Technology", "Finance", "Healthcare", "Education"];
    const positions = ["Engineer", "Manager", "Analyst", "Designer"];

    console.log("🏢 行业统计:");
    for (const industry of industries) {
      const count = await contract.getIndustrySubmissionCount(industry);
      if (count > 0) {
        console.log(`   ${industry}: ${count} 人`);
      }
    }
    console.log();

    console.log("💼 职位统计:");
    for (const position of positions) {
      const count = await contract.getPositionSubmissionCount(position);
      if (count > 0) {
        console.log(`   ${position}: ${count} 人`);
      }
    }
  } catch (error) {
    console.error("❌ 查询失败:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


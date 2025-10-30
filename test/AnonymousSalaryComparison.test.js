const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AnonymousSalaryComparisonSimple", function () {
  let contract;
  let owner, user1, user2, user3;

  beforeEach(async function () {
    // 获取测试账户
    [owner, user1, user2, user3] = await ethers.getSigners();

    // 部署合约
    const AnonymousSalaryComparison = await ethers.getContractFactory("AnonymousSalaryComparisonSimple");
    contract = await AnonymousSalaryComparison.deploy();
    await contract.waitForDeployment();
  });

  describe("部署", function () {
    it("应该正确部署合约", async function () {
      expect(await contract.getAddress()).to.be.properAddress;
    });

    it("初始提交数应该为 0", async function () {
      expect(await contract.totalSubmissions()).to.equal(0);
    });
  });

  describe("薪资提交", function () {
    it("应该允许用户提交薪资", async function () {
      const industry = "Technology";
      const position = "Software Engineer";
      const salary = 100000;
      const salt = ethers.randomBytes(32);

      // 创建薪资哈希
      const salaryHash = ethers.keccak256(ethers.solidityPacked(["uint256", "bytes32"], [salary, salt]));

      await expect(
        contract.connect(user1).submitSalary(salaryHash, industry, position)
      ).to.emit(contract, "SalarySubmitted");

      expect(await contract.totalSubmissions()).to.equal(1);
    });

    it("应该拒绝空行业名称", async function () {
      const salaryHash = ethers.randomBytes(32);

      await expect(
        contract.connect(user1).submitSalary(salaryHash, "", "Engineer")
      ).to.be.revertedWith("Industry cannot be empty");
    });

    it("应该拒绝空职位名称", async function () {
      const salaryHash = ethers.randomBytes(32);

      await expect(
        contract.connect(user1).submitSalary(salaryHash, "Tech", "")
      ).to.be.revertedWith("Position cannot be empty");
    });

    it("应该允许用户更新薪资", async function () {
      const industry = "Technology";
      const position = "Software Engineer";
      const salaryHash1 = ethers.randomBytes(32);
      const salaryHash2 = ethers.randomBytes(32);

      // 第一次提交
      await contract.connect(user1).submitSalary(salaryHash1, industry, position);
      expect(await contract.totalSubmissions()).to.equal(1);

      // 更新提交
      await contract.connect(user1).submitSalary(salaryHash2, industry, position);
      expect(await contract.totalSubmissions()).to.equal(1); // 总数不变
    });
  });

  describe("用户信息查询", function () {
    beforeEach(async function () {
      const salaryHash = ethers.randomBytes(32);
      await contract.connect(user1).submitSalary(salaryHash, "Technology", "Engineer");
    });

    it("应该返回正确的用户信息", async function () {
      const [industry, position, timestamp, exists, revealed] = await contract.getUserInfo(user1.address);

      expect(industry).to.equal("Technology");
      expect(position).to.equal("Engineer");
      expect(exists).to.be.true;
      expect(revealed).to.be.false;
      expect(timestamp).to.be.gt(0);
    });

    it("未提交的用户应该返回不存在", async function () {
      const [, , , exists] = await contract.getUserInfo(user2.address);
      expect(exists).to.be.false;
    });
  });

  describe("统计信息", function () {
    beforeEach(async function () {
      const salaryHash = ethers.randomBytes(32);

      // 多个用户提交不同行业和职位
      await contract.connect(user1).submitSalary(salaryHash, "Technology", "Engineer");
      await contract.connect(user2).submitSalary(salaryHash, "Technology", "Manager");
      await contract.connect(user3).submitSalary(salaryHash, "Finance", "Analyst");
    });

    it("应该正确统计总提交数", async function () {
      expect(await contract.totalSubmissions()).to.equal(3);
    });

    it("应该正确统计行业提交数", async function () {
      expect(await contract.getIndustrySubmissionCount("Technology")).to.equal(2);
      expect(await contract.getIndustrySubmissionCount("Finance")).to.equal(1);
    });

    it("应该正确统计职位提交数", async function () {
      expect(await contract.getPositionSubmissionCount("Engineer")).to.equal(1);
      expect(await contract.getPositionSubmissionCount("Manager")).to.equal(1);
      expect(await contract.getPositionSubmissionCount("Analyst")).to.equal(1);
    });
  });

  describe("薪资揭示和排名计算", function () {
    it("应该允许用户揭示薪资", async function () {
      const salary = 100000;
      const salt = ethers.randomBytes(32);
      const salaryHash = ethers.keccak256(ethers.solidityPacked(["uint256", "bytes32"], [salary, salt]));

      await contract.connect(user1).submitSalary(salaryHash, "Technology", "Engineer");

      await expect(
        contract.connect(user1).revealSalary(salary, salt)
      ).to.emit(contract, "SalaryRevealed")
        .withArgs(user1.address, salary);

      const [, , , , revealed] = await contract.getUserInfo(user1.address);
      expect(revealed).to.be.true;
    });

    it("应该拒绝错误的薪资或盐值", async function () {
      const salary = 100000;
      const salt = ethers.randomBytes(32);
      const salaryHash = ethers.keccak256(ethers.solidityPacked(["uint256", "bytes32"], [salary, salt]));

      await contract.connect(user1).submitSalary(salaryHash, "Technology", "Engineer");

      await expect(
        contract.connect(user1).revealSalary(999999, salt)
      ).to.be.revertedWith("Invalid salary or salt");
    });

    it("应该正确计算排名", async function () {
      // 提交多个用户的薪资
      const users = [user1, user2, user3];
      const salaries = [100000, 150000, 80000];

      for (let i = 0; i < users.length; i++) {
        const salt = ethers.randomBytes(32);
        const salaryHash = ethers.keccak256(ethers.solidityPacked(["uint256", "bytes32"], [salaries[i], salt]));
        await contract.connect(users[i]).submitSalary(salaryHash, "Technology", "Engineer");
        await contract.connect(users[i]).revealSalary(salaries[i], salt);
      }

      // user2 (150000) 应该排名最高
      const [globalPercentile2] = await contract.calculateRanking(user2.address);
      expect(globalPercentile2).to.equal(100); // 100% 的人薪资低于他

      // user3 (80000) 应该排名最低
      const [globalPercentile3] = await contract.calculateRanking(user3.address);
      expect(globalPercentile3).to.equal(0); // 0% 的人薪资低于他

      // user1 (100000) 应该在中间
      const [globalPercentile1] = await contract.calculateRanking(user1.address);
      expect(globalPercentile1).to.equal(50); // 50% 的人薪资低于他
    });
  });

  describe("Gas 消耗测试", function () {
    it("应该记录提交薪资的 gas 消耗", async function () {
      const salaryHash = ethers.randomBytes(32);
      const tx = await contract.connect(user1).submitSalary(
        salaryHash,
        "Technology",
        "Engineer"
      );
      const receipt = await tx.wait();

      console.log("      提交薪资 Gas 消耗:", receipt.gasUsed.toString());
      expect(receipt.gasUsed).to.be.lt(500000); // 应该小于 500k gas
    });

    it("应该记录揭示薪资的 gas 消耗", async function () {
      const salary = 100000;
      const salt = ethers.randomBytes(32);
      const salaryHash = ethers.keccak256(ethers.solidityPacked(["uint256", "bytes32"], [salary, salt]));

      await contract.connect(user1).submitSalary(salaryHash, "Technology", "Engineer");

      const tx = await contract.connect(user1).revealSalary(salary, salt);
      const receipt = await tx.wait();

      console.log("      揭示薪资 Gas 消耗:", receipt.gasUsed.toString());
      expect(receipt.gasUsed).to.be.lt(200000); // 应该小于 200k gas
    });
  });
});


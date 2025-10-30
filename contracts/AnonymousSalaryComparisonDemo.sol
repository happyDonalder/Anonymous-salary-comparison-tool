// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title AnonymousSalaryComparisonDemo
 * @notice 匿名薪资比较工具 - 演示版本（使用哈希模拟加密）
 * @dev 这是一个演示版本，使用哈希来模拟 FHE 加密，用于黑客松展示
 */
contract AnonymousSalaryComparisonDemo {
    // 薪资提交记录
    struct SalarySubmission {
        bytes32 salaryHash;       // 薪资哈希（模拟加密）
        string industry;          // 行业
        string position;          // 职位
        uint256 timestamp;        // 提交时间
        bool exists;              // 是否存在
    }

    // 用户地址 => 薪资提交记录
    mapping(address => SalarySubmission) public salarySubmissions;
    
    // 所有提交者地址列表
    address[] public submitters;
    
    // 行业 => 提交者地址列表
    mapping(string => address[]) public industrySubmitters;
    
    // 职位 => 提交者地址列表
    mapping(string => address[]) public positionSubmitters;
    
    // 总提交数
    uint256 public totalSubmissions;
    
    // 事件
    event SalarySubmitted(address indexed user, string industry, string position, uint256 timestamp);

    /**
     * @notice 提交薪资数据（演示版本）
     * @param salaryHash 薪资哈希（模拟加密数据）
     * @param industry 行业名称
     * @param position 职位名称
     */
    function submitSalary(
        bytes32 salaryHash,
        string calldata industry,
        string calldata position
    ) external {
        require(salaryHash != bytes32(0), "Salary hash cannot be empty");
        require(bytes(industry).length > 0, "Industry cannot be empty");
        require(bytes(position).length > 0, "Position cannot be empty");

        // 如果用户之前没有提交过，添加到列表
        if (!salarySubmissions[msg.sender].exists) {
            submitters.push(msg.sender);
            industrySubmitters[industry].push(msg.sender);
            positionSubmitters[position].push(msg.sender);
            totalSubmissions++;
        } else {
            // 如果行业或职位变更，需要更新索引
            string memory oldIndustry = salarySubmissions[msg.sender].industry;
            string memory oldPosition = salarySubmissions[msg.sender].position;
            
            if (keccak256(bytes(oldIndustry)) != keccak256(bytes(industry))) {
                _removeFromArray(industrySubmitters[oldIndustry], msg.sender);
                industrySubmitters[industry].push(msg.sender);
            }
            
            if (keccak256(bytes(oldPosition)) != keccak256(bytes(position))) {
                _removeFromArray(positionSubmitters[oldPosition], msg.sender);
                positionSubmitters[position].push(msg.sender);
            }
        }

        // 保存薪资提交记录
        salarySubmissions[msg.sender] = SalarySubmission({
            salaryHash: salaryHash,
            industry: industry,
            position: position,
            timestamp: block.timestamp,
            exists: true
        });

        emit SalarySubmitted(msg.sender, industry, position, block.timestamp);
    }

    /**
     * @notice 获取用户的薪资提交信息
     * @param user 用户地址
     * @return industry 行业
     * @return position 职位
     * @return timestamp 提交时间
     * @return exists 是否存在
     */
    function getUserInfo(address user) external view returns (
        string memory industry,
        string memory position,
        uint256 timestamp,
        bool exists
    ) {
        SalarySubmission memory submission = salarySubmissions[user];
        return (submission.industry, submission.position, submission.timestamp, submission.exists);
    }

    /**
     * @notice 获取用户的薪资哈希
     * @param user 用户地址
     * @return 薪资哈希
     */
    function getSalaryHash(address user) external view returns (bytes32) {
        require(salarySubmissions[user].exists, "User has not submitted salary");
        return salarySubmissions[user].salaryHash;
    }

    /**
     * @notice 获取行业的提交者数量
     * @param industry 行业名称
     * @return 提交者数量
     */
    function getIndustrySubmissionCount(string calldata industry) external view returns (uint256) {
        return industrySubmitters[industry].length;
    }

    /**
     * @notice 获取职位的提交者数量
     * @param position 职位名称
     * @return 提交者数量
     */
    function getPositionSubmissionCount(string calldata position) external view returns (uint256) {
        return positionSubmitters[position].length;
    }

    /**
     * @notice 获取所有提交者列表
     * @return 提交者地址数组
     */
    function getAllSubmitters() external view returns (address[] memory) {
        return submitters;
    }

    /**
     * @notice 获取行业的所有提交者
     * @param industry 行业名称
     * @return 提交者地址数组
     */
    function getIndustrySubmitters(string calldata industry) external view returns (address[] memory) {
        return industrySubmitters[industry];
    }

    /**
     * @notice 获取职位的所有提交者
     * @param position 职位名称
     * @return 提交者地址数组
     */
    function getPositionSubmitters(string calldata position) external view returns (address[] memory) {
        return positionSubmitters[position];
    }

    /**
     * @notice 模拟排名计算（演示用）
     * @param user 用户地址
     * @return globalRank 全球排名百分位
     * @return industryRank 行业排名百分位
     * @return positionRank 职位排名百分位
     */
    function calculateRanking(address user) external view returns (
        uint256 globalRank,
        uint256 industryRank,
        uint256 positionRank
    ) {
        require(salarySubmissions[user].exists, "User has not submitted salary");
        
        // 模拟排名计算（基于哈希的伪随机数）
        bytes32 userHash = salarySubmissions[user].salaryHash;
        
        globalRank = uint256(keccak256(abi.encodePacked(userHash, "global"))) % 100;
        industryRank = uint256(keccak256(abi.encodePacked(userHash, "industry"))) % 100;
        positionRank = uint256(keccak256(abi.encodePacked(userHash, "position"))) % 100;
        
        return (globalRank, industryRank, positionRank);
    }

    /**
     * @notice 从数组中移除地址（内部函数）
     */
    function _removeFromArray(address[] storage array, address addr) private {
        for (uint256 i = 0; i < array.length; i++) {
            if (array[i] == addr) {
                array[i] = array[array.length - 1];
                array.pop();
                break;
            }
        }
    }
}

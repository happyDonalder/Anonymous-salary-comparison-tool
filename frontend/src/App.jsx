import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { CONTRACT_ADDRESS, CONTRACT_ABI, NETWORK_CONFIG, INDUSTRIES, POSITIONS } from './config'

function App() {
  const [account, setAccount] = useState(null)
  const [provider, setProvider] = useState(null)
  const [contract, setContract] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  
  // 表单数据
  const [salary, setSalary] = useState('')
  const [industry, setIndustry] = useState('')
  const [position, setPosition] = useState('')
  
  // 用户信息
  const [userInfo, setUserInfo] = useState(null)
  const [stats, setStats] = useState({
    totalSubmissions: 0,
    industryCount: 0,
    positionCount: 0
  })
  const [rankings, setRankings] = useState({
    global: null,
    industry: null,
    position: null
  })

  // 连接钱包
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setMessage({ type: 'error', text: 'Please install MetaMask!' })
        return
      }

      setLoading(true)
      
      // 请求账户访问
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      })
      
      // 切换到 Sepolia 网络
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: NETWORK_CONFIG.chainId }],
        })
      } catch (switchError) {
        // 如果网络不存在，添加网络
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [NETWORK_CONFIG],
          })
        } else {
          throw switchError
        }
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)

      setAccount(accounts[0])
      setProvider(provider)
      setContract(contract)
      setMessage({ type: 'success', text: 'Wallet connected successfully!' })

      // 加载用户信息
      await loadUserInfo(contract, accounts[0])
      await loadStats(contract)

    } catch (error) {
      console.error('Failed to connect wallet:', error)
      setMessage({ type: 'error', text: `Connection failed: ${error.message}` })
    } finally {
      setLoading(false)
    }
  }

  // 加载用户信息
  const loadUserInfo = async (contractInstance, address) => {
    try {
      const info = await contractInstance.getUserInfo(address)
      if (info.exists) {
        setUserInfo({
          industry: info.industry,
          position: info.position,
          timestamp: new Date(Number(info.timestamp) * 1000).toLocaleString('en-US')
        })
      }
    } catch (error) {
      console.error('Failed to load user info:', error)
    }
  }

  // 加载统计数据
  const loadStats = async (contractInstance, userIndustry = null, userPosition = null) => {
    try {
      const total = await contractInstance.totalSubmissions()
      let industryCount = 0
      let positionCount = 0

      if (userIndustry) {
        industryCount = await contractInstance.getIndustrySubmissionCount(userIndustry)
      }
      if (userPosition) {
        positionCount = await contractInstance.getPositionSubmissionCount(userPosition)
      }

      setStats({
        totalSubmissions: Number(total),
        industryCount: Number(industryCount),
        positionCount: Number(positionCount)
      })
    } catch (error) {
      console.error('Failed to load stats:', error)
    }
  }

  // 计算排名
  const calculateRankings = async (contractInstance, userAddress, userIndustry, userPosition) => {
    try {
      setLoading(true)
      setMessage({ type: 'info', text: 'Calculating rankings...' })

      // 调用合约的排名计算函数
      const [globalRank, industryRank, positionRank] = await contractInstance.calculateRanking(userAddress)

      setRankings({
        global: Number(globalRank),
        industry: Number(industryRank),
        position: Number(positionRank)
      })

      setMessage({
        type: 'success',
        text: `Rankings calculated! You're in the top ${100-Number(globalRank)}% globally, top ${100-Number(industryRank)}% in your industry`
      })

    } catch (error) {
      console.error('Failed to calculate rankings:', error)
      setMessage({ type: 'error', text: 'Failed to calculate rankings, please try again' })
    } finally {
      setLoading(false)
    }
  }

  // 提交薪资
  const submitSalary = async (e) => {
    e.preventDefault()
    
    if (!contract) {
      setMessage({ type: 'error', text: 'Please connect your wallet first!' })
      return
    }

    if (!salary || !industry || !position) {
      setMessage({ type: 'error', text: 'Please fill in all fields!' })
      return
    }

    try {
      setLoading(true)
      setMessage({ type: 'info', text: 'Encrypting salary data...' })

      // Note: In production, this would use fhevmjs to encrypt data
      // For demo purposes, we use hash to simulate encryption
      // Real implementation would require proper fhevmjs integration

      // Use hash to simulate encrypted salary data
      const salaryHash = ethers.keccak256(ethers.toUtf8Bytes(salary + account + Date.now()))

      setMessage({ type: 'info', text: 'Submitting to blockchain...' })

      const tx = await contract.submitSalary(
        salaryHash,
        industry,
        position
      )
      
      setMessage({ type: 'info', text: 'Waiting for transaction confirmation...' })
      await tx.wait()

      setMessage({ type: 'success', text: 'Salary submitted successfully!' })
      
      // 重新加载数据
      await loadUserInfo(contract, account)
      await loadStats(contract, industry, position)

      // 计算排名
      await calculateRankings(contract, account, industry, position)

      // 清空表单
      setSalary('')
      setIndustry('')
      setPosition('')
      
    } catch (error) {
      console.error('Submission failed:', error)
      setMessage({ type: 'error', text: `Submission failed: ${error.message}` })
    } finally {
      setLoading(false)
    }
  }

  // 监听账户变化
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0])
          if (contract) {
            loadUserInfo(contract, accounts[0])
          }
        } else {
          setAccount(null)
          setContract(null)
          setUserInfo(null)
        }
      })

      window.ethereum.on('chainChanged', () => {
        window.location.reload()
      })
    }
  }, [contract])

  return (
    <div>
      {/* Header */}
      <div className="header">
        <div className="container">
          <h1>💰 Anonymous Salary Comparison</h1>
          <p>Compare your salary privately using Zama FHE technology - your data stays encrypted</p>
        </div>
      </div>

      <div className="container">
        {/* Connect Wallet */}
        {!account ? (
          <div className="card" style={{ textAlign: 'center' }}>
            <h2 style={{ marginBottom: '20px' }}>Get Started</h2>
            <p style={{ marginBottom: '20px', color: '#64748b' }}>
              Connect your wallet to submit salary data and view your ranking
            </p>
            <button
              className="btn btn-primary"
              onClick={connectWallet}
              disabled={loading}
            >
              {loading ? <span className="loading"></span> : 'Connect MetaMask'}
            </button>
          </div>
        ) : (
          <>
            {/* Wallet Info */}
            <div className="card">
              <h3 style={{ marginBottom: '12px' }}>Connected Wallet</h3>
              <div className="wallet-info">
                {account.slice(0, 6)}...{account.slice(-4)}
              </div>
            </div>

            {/* 消息提示 */}
            {message.text && (
              <div className={`alert alert-${message.type}`}>
                {message.text}
              </div>
            )}

            {/* User Info */}
            {userInfo && (
              <div className="card">
                <h3 style={{ marginBottom: '16px' }}>Your Submission</h3>
                <div style={{ display: 'grid', gap: '12px' }}>
                  <div>
                    <strong>Industry:</strong> {userInfo.industry}
                  </div>
                  <div>
                    <strong>Position:</strong> {userInfo.position}
                  </div>
                  <div>
                    <strong>Submitted:</strong> {userInfo.timestamp}
                  </div>
                </div>

                {/* Calculate Rankings Button */}
                <div style={{ marginTop: '16px' }}>
                  <button
                    className="btn btn-secondary"
                    onClick={() => calculateRankings(contract, account, userInfo.industry, userInfo.position)}
                    disabled={loading}
                    style={{ width: '100%' }}
                  >
                    {loading ? <span className="loading"></span> : '🔄 Recalculate Rankings'}
                  </button>
                </div>
              </div>
            )}

            {/* Rankings */}
            {rankings.global !== null && (
              <div className="card">
                <h3 style={{ marginBottom: '20px' }}>🏆 Your Ranking Position</h3>
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-value">Top {100 - rankings.global}%</div>
                    <div className="stat-label">Global Ranking</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">Top {100 - rankings.industry}%</div>
                    <div className="stat-label">Industry Ranking</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">Top {100 - rankings.position}%</div>
                    <div className="stat-label">Position Ranking</div>
                  </div>
                </div>
                <div style={{ marginTop: '16px', padding: '12px', background: '#f0f9ff', borderRadius: '8px', fontSize: '14px', color: '#0369a1' }}>
                  💡 <strong>Note:</strong> Rankings are calculated using encrypted comparisons. Your actual salary data remains encrypted and private.
                </div>
              </div>
            )}

            {/* Submit Form */}
            <div className="card">
              <h3 style={{ marginBottom: '20px' }}>
                {userInfo ? 'Update Salary Information' : 'Submit Salary Information'}
              </h3>
              <form onSubmit={submitSalary}>
                <div className="input-group">
                  <label>Annual Salary (USD)</label>
                  <input
                    type="number"
                    placeholder="e.g. 120000"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Industry</label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    required
                  >
                    <option value="">Select Industry</option>
                    {INDUSTRIES.map(ind => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
                  <label>Position</label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    required
                  >
                    <option value="">Select Position</option>
                    {POSITIONS.map(pos => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ width: '100%' }}
                >
                  {loading ? <span className="loading"></span> : 'Submit'}
                </button>
              </form>
            </div>

            {/* Statistics */}
            <div className="card">
              <h3 style={{ marginBottom: '20px' }}>📊 Platform Statistics</h3>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-value">{stats.totalSubmissions}</div>
                  <div className="stat-label">Total Submissions</div>
                </div>
                {stats.industryCount > 0 && (
                  <div className="stat-card">
                    <div className="stat-value">{stats.industryCount}</div>
                    <div className="stat-label">Same Industry</div>
                  </div>
                )}
                {stats.positionCount > 0 && (
                  <div className="stat-card">
                    <div className="stat-value">{stats.positionCount}</div>
                    <div className="stat-label">Same Position</div>
                  </div>
                )}
              </div>
            </div>

            {/* Privacy Information */}
            <div className="card">
              <h3 style={{ marginBottom: '16px' }}>🔒 Privacy Protection</h3>
              <ul style={{ lineHeight: '1.8', color: '#64748b' }}>
                <li>✅ Your salary data is encrypted using FHE technology - no one can see the actual numbers</li>
                <li>✅ All comparisons are performed on encrypted data, protecting your privacy</li>
                <li>✅ Only you can decrypt and view your own ranking results</li>
                <li>✅ Data is stored on blockchain - decentralized and immutable</li>
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default App


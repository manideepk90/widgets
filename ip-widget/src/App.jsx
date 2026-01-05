import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [ip, setIp] = useState('Loading...')
  const [time, setTime] = useState(new Date().toLocaleTimeString())

  useEffect(() => {
    async function fetchIp() {
      if (window.electronAPI) {
        const ipAddress = await window.electronAPI.getIp()
        setIp(ipAddress)
      } else {
        setIp('Browser Mode')
      }
    }
    fetchIp()
    const ipInterval = setInterval(fetchIp, 10000)

    const timeInterval = setInterval(() => {
        setTime(new Date().toLocaleTimeString())
    }, 1000)

    return () => {
        clearInterval(ipInterval)
        clearInterval(timeInterval)
    }
  }, [])

  const handleCopy = () => {
    navigator.clipboard.writeText(ip)
  }

  const handleMute = async () => {
    if (window.electronAPI) await window.electronAPI.toggleMute()
  }

  const handleWifi = async () => {
    if (window.electronAPI) await window.electronAPI.toggleWifi()
  }

  return (
    <div className="widget-container">
      <div className="time">{time}</div>
      
      <div className="content">
        <div className="label">WIFI IP ADDRESS</div>
        <div className="ip-address">{ip}</div>
      </div>

      <div className="controls">
          <button onClick={handleCopy} title="Copy IP">📋 Copy</button>
          <button onClick={handleMute} title="Toggle Mute">🔇 Mute</button>
          <button onClick={handleWifi} title="Toggle Wifi">📶 WiFi</button>
      </div>
    </div>
  )
}

export default App

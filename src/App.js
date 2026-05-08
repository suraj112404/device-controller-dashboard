import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const socket = io('https://device-controller-server-production.up.railway.app');

function App() {
  const [devices, setDevices] = useState([]);
  const [connected, setConnected] = useState(false);
  const [commandResponses, setCommandResponses] = useState({});
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    socket.on('connect', () => {
      setConnected(true);
      socket.emit('register-device', {
        name: 'Primary Controller',
        type: 'controller'
      });
    });
    socket.on('devices-list', (list) => setDevices(list));
    socket.on('receive-response', (response) => {
      setCommandResponses(prev => ({
        ...prev,
        [response.deviceName]: response
      }));
    });
    socket.on('new-notification', (notif) => {
      setNotifications(prev => [notif, ...prev].slice(0, 10));
    });
    socket.on('disconnect', () => setConnected(false));
    return () => socket.off();
  }, []);

  const sendCommand = (deviceId, command) => {
    socket.emit('send-command', { targetId: deviceId, command });
  };

  return (
    <div style={styles.app}>
      <div style={styles.header}>
        <h1 style={styles.title}>📱 Device Controller</h1>
        <div style={styles.badge}>
          <span style={{...styles.dot, background: connected ? '#00ff88' : '#ff4444'}}></span>
          {connected ? 'Connected ✅' : 'Disconnected ❌'}
        </div>
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>🔗 Devices ({devices.length})</h2>
        {devices.length === 0 ? (
          <div style={styles.empty}>
            <p>⏳ Koi device connected nahi...</p>
            <p style={{fontSize:'14px', color:'#888'}}>Agent app install karo baaki phones pe</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {devices.map((device) => (
              <div key={device.id} style={styles.card}>
                <div style={styles.icon}>{device.type === 'controller' ? '👑' : '📱'}</div>
                <h3 style={styles.name}>{device.name}</h3>
                <p style={styles.info}>🔋 {device.battery}</p>
                <p style={styles.info}>📶 {device.network}</p>
                <p style={styles.time}>Connected: {device.connectedAt}</p>
                {device.type === 'agent' && (
                  <div style={styles.buttons}>
                    <button style={styles.btnGreen} onClick={() => sendCommand(device.id, 'ping')}>🏓 Ping</button>
                    <button style={styles.btnBlue} onClick={() => sendCommand(device.id, 'battery')}>🔋 Battery</button>
                    <button style={styles.btnPurple} onClick={() => sendCommand(device.id, 'device-info')}>📊 Info</button>
                    <button style={styles.btnOrange} onClick={() => sendCommand(device.id, 'network')}>📶 Network</button>
                  </div>
                )}
                {commandResponses[device.name] && (
                  <div style={styles.response}>
                    <p style={{color:'#00ff88', margin:0, fontSize:'12px'}}>
                      📨 {commandResponses[device.name].type}:
                    </p>
                    <p style={{color:'#fff', margin:'4px 0 0 0'}}>
                      {commandResponses[device.name].value}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>🔔 Notifications ({notifications.length})</h2>
        {notifications.length === 0 ? (
          <div style={styles.empty}><p>Koi notification nahi abhi...</p></div>
        ) : (
          notifications.map((n, i) => (
            <div key={i} style={styles.notif}>
              <strong>{n.from}</strong>: {n.title} — {n.body}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  app: {minHeight:'100vh', background:'#0a0a0a', color:'#fff', fontFamily:'Arial', padding:'20px'},
  header: {display:'flex', justifyContent:'space-between', alignItems:'center', background:'#1a1a2e', padding:'20px', borderRadius:'12px', marginBottom:'24px'},
  title: {margin:0, fontSize:'24px', color:'#00ff88'},
  badge: {display:'flex', alignItems:'center', gap:'8px', background:'#16213e', padding:'8px 16px', borderRadius:'20px'},
  dot: {width:'10px', height:'10px', borderRadius:'50%', display:'inline-block'},
  section: {background:'#1a1a2e', borderRadius:'12px', padding:'20px', marginBottom:'20px'},
  sectionTitle: {color:'#00ff88', marginTop:0, marginBottom:'16px'},
  grid: {display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(250px, 1fr))', gap:'16px'},
  card: {background:'#16213e', borderRadius:'12px', padding:'16px', textAlign:'center'},
  icon: {fontSize:'40px', marginBottom:'8px'},
  name: {color:'#fff', margin:'0 0 8px 0', fontSize:'16px'},
  info: {color:'#888', fontSize:'13px', margin:'4px 0'},
  time: {color:'#555', fontSize:'11px', margin:'8px 0'},
  buttons: {display:'flex', flexDirection:'column', gap:'8px', marginTop:'12px'},
  btnGreen: {background:'#00ff88', color:'#000', border:'none', padding:'8px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold'},
  btnBlue: {background:'#0066ff', color:'#fff', border:'none', padding:'8px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold'},
  btnPurple: {background:'#9900ff', color:'#fff', border:'none', padding:'8px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold'},
  btnOrange: {background:'#ff6600', color:'#fff', border:'none', padding:'8px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold'},
  empty: {textAlign:'center', padding:'40px', color:'#555', background:'#16213e', borderRadius:'8px'},
  response: {background:'#0a0a0a', padding:'10px', borderRadius:'8px', marginTop:'10px', borderLeft:'3px solid #00ff88', textAlign:'left'},
  notif: {background:'#16213e', padding:'12px', borderRadius:'8px', marginBottom:'8px', borderLeft:'4px solid #00ff88'},
};

export default App;
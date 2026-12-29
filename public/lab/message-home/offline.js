if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/message-home/sw.js',{scope:'/lab/message-home'}).catch(()=>{});

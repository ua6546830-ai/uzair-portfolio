if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/dinner-five/sw.js',{scope:'/lab/dinner-five'}).catch(()=>{});

if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/pain-or-doctor/sw.js',{scope:'/lab/pain-or-doctor'}).catch(()=>{});

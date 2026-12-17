const http = require('http');
http.get('http://127.0.0.1:3000/api/analyze?idea=test', res => {
  console.log("Status:", res.statusCode);
});

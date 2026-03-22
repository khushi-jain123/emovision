require('dotenv').config();
const mongoose = require('mongoose');

console.log('Testing MONGO_URI:', process.env.MONGO_URI.replace(/:([^:@]+)@/, ':****@'));

mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log('SUCCESS: MongoDB connected successfully');
    process.exit(0);
}).catch(err => {
    console.error('ERROR:', err.message);
    if (err.message.includes('bad auth')) {
        console.error('HINT: Check your username and password.');
    } else if (err.message.includes('ECONNREFUSED')) {
        console.error('HINT: Connection refused. Is the database running?');
    } else if (err.message.includes('IP')) {
        console.error('HINT: Your IP address might not be whitelisted in MongoDB Atlas.');
    }
    process.exit(1);
});

//import bcrypt from "bcryptjs";
//const password = "rahul123";
//const hashedPassword = await bcrypt.hash(password, 12);
//console.log("Original:",password);
//console.log("Hashed:",hashedPassword);

import bcrypt from "bcryptjs";
const password = "rahul123";
const hashedPassword = await bcrypt.hash(password, 12);
const isMatch = await bcrypt.compare(
    "rahul123",
    hashedPassword
);
console.log(isMatch);
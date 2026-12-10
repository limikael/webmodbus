import ModbusRTU from "modbus-serial";

let client=new ModbusRTU();

await client.connectTCP("localhost",{port: 502});

client.setID(1);

let result=await client.readHoldingRegisters(3095,1);

console.log(result);

await client.close();
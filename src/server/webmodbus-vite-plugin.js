import WebModbusServer from "./WebModbusServer.js";
import {connectRequestMiddleware} from "../utils/connect-util.js";

export function webmodbusVitePlugin(options = {}) {
	if (!options.pathname)
		options.pathname="/webmodbus";

	const webModbusServer=new WebModbusServer(options);

	return {
		name: "webmodbus",
		configureServer: async (server)=>{
			server.middlewares.use(connectRequestMiddleware(webModbusServer.fetch));
		}
  	};
}
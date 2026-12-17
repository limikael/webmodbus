import {fetchJson} from "../src/utils/js-util.js";

let a=[
	await fetchJson("http://localhost:5173/webmodbus/192.168.5.1/1/403096"),
	await fetchJson("http://localhost:5173/webmodbus/192.168.5.1/1/100001"),
	await fetchJson("http://localhost:5173/webmodbus/192.168.5.1/1/100002"),
];

console.log(a);
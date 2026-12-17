export function awaitEvent(target, eventName) {
	return new Promise((resolve, reject)=>{
		function handle(...args) {
			if (target.off)
				target.off(eventName,handle);

			if (target.removeEventListener)
				target.removeEventListener(eventName,handle);

			resolve(...args);
		}

		if (target.on)
			target.on(eventName,handle);

		if (target.addEventListener)
			target.addEventListener(eventName,handle);
	});
}

export function pathSplit(pathString) {
	return pathString.split("/").filter(s=>s.length);
}

export class ResolvablePromise extends Promise {
    constructor(executor) {
        let resolve, reject;

        super((res, rej) => {
            resolve = res;
            reject = rej;

            if (executor) {
                executor(res, rej);
            }
        });

        this.resolve = resolve;
        this.reject = reject;
    }
}

export function jsonEq(a,b) {
	return (JSON.stringify(a)==JSON.stringify(b));
}

export async function fetchJson(url, options) {
	let response=await fetch(url,options);
	if (response.status!=200) {
		let text=await response.text();
		throw new Error(text);
	}

	return await response.json();
}
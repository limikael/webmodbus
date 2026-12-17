# WebModbus

A simple HTTP interface for communicating with Modbus TCP devices from web applications.

WebModbus provides an HTTP proxy between web applications and Modbus devices. Once the proxy is running, devices can be accessed through a simple REST API.

## Running the proxy

The proxy can be started in two ways:

- **CLI** – Run WebModbus as a standalone proxy server.
- **Vite plugin** – Integrate the proxy into a Vite development server.

## REST API

Endpoints follow this format:

```text
/:host/:unitId/:address
```

For example, read holding register `400001` from unit `1` at `192.168.5.1`:

```js
const response = await fetch(
    "http://localhost:5173/192.168.5.1/1/400001"
);

const value = await response.json();
```

Write a register using POST:

```js
await fetch(
    "http://localhost:5173/192.168.5.1/1/400001",
    {
        method: "POST",
        body: "123"
    }
);
```

## License

See LICENSE.
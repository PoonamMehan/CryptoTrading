import {WebSocketServer} from "ws";

const ws = new WebSocket("wss://stream.binance.com/stream");
ws.on("open", ()=>{
    console.log("Connection started");
})

ws.on("message", (data)=>{
    console.log(data);
})


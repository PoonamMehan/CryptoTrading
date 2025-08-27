//GET CODE FROM BINANCE -> STORE IT IN DB & PUBsub to frontend -> 

import { WebSocket} from "ws";
import { Client } from 'pg';

const client = new Client({
    connectionString: 'postgresql://postgres:mypasswordtrading@localhost:5432/tradingDB'
})

await client.connect();
console.log("Connected to db");

function getDataStoreData(){
    const ws = new WebSocket("wss://stream.binance.com:9443/ws/btcusdt@trade");
    ws.on("open", ()=>{
        console.log("Connection started");
    })

    ws.on("message", async(data)=>{
        const d = JSON.parse(data);
        // console.log("here1 ", d);
        // console.log("here2 ", new Date(d.t));
        // console.log("here3 ", d.s, " type", typeof(d.s));
        console.log("here4 ", parseFloat(d.p), " type", typeof(parseFloat(d.p)));
        await client.query("INSERT INTO all_trades(time, asset, price) VALUES ($1, $2, $3)", [new Date(d.t), d.s, d.p])
    })

    ws.on("close", ()=>{
        console.log("Connection is closed.");
    })

}

// getDataStoreData()

// const tableData = await client.query("SELECT * FROM all_trades")
// console.log("table data: ", tableData)

const queryOneMin = `SELECT 
                        time_bucket('1 minute', time) AS timestamp,
                        asset AS asset,
                        first(price, time) AS open,
                        max(price) AS high,
                        last(price, time) AS close,
                        min(price) AS low,
                        count(*) AS vol
                    FROM all_trades
                    WHERE asset='BTCUSDT'
                    GROUP BY timestamp
                    ORDER BY timestamp DESC
                    `

// CREATE MATERIALIZED VIEW trades_5m
// WITH (timescaledb.continuous) AS 
// SELECT 
//   time_bucket('5 minutes', time) AS timestamp,
//   asset AS asset,
//   first(price, time) AS open,
//   max(price) AS high,
//   last(price, time) AS close,
//   min(price) AS low,
//   count(*) AS vol
// FROM all_trades
// GROUP BY timestamp, asset
// ORDER BY timestamp DESC;


// SELECT add_continuous_aggregate_policy('trades_5m',
//     start_offset => INTERVAL '1 day',
//     end_offset => INTERVAL '1 hour',
//     schedule_interval => INTERVAL '5 minutes');

// const oneMinTableData = await client.query(queryOneMin);
// console.log(oneMinTableData.rows);
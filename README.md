<div align="center">

![MedicalChain — A Python blockchain for medical records](assets/banner.svg)

[![Live on Vercel](https://img.shields.io/badge/Live_demo-Vercel-15152d?style=for-the-badge&logo=vercel)](https://python-blockchain-for-medical-recor.vercel.app)
[![Python](https://img.shields.io/badge/Python-3.7%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
![Proof of work](https://img.shields.io/badge/Proof_of_work-SHA--256-6348d8?style=for-the-badge)
![Storage](https://img.shields.io/badge/Storage-JSON-008a82?style=for-the-badge)

**Explore a three-block chain and see how changing one fictional test result breaks hash verification.**

[Open the live explorer](https://python-blockchain-for-medical-recor.vercel.app) · [Run locally](#run-locally)

</div>

## Try the demo

Select **Block 1**, then **Simulate tampering**. The browser changes the blood test result and recalculates the block’s SHA-256 hash. It no longer matches the stored hash. Choose **Restore record** to verify the chain again.

[![MedicalChain explorer showing two sample transactions, linked hashes and the mining nonce](assets/preview.png)](https://python-blockchain-for-medical-recor.vercel.app)

## How it works

The Python script queues sample transactions, tracks wallet balances and mines blocks by searching for hashes that start with three zeros. Each block references the previous block’s hash. The script saves the blocks to JSON and reloads them.

The Vercel explorer reads the repository’s sample JSON. All edits stay in the browser tab.

> [!IMPORTANT]
> The records are public and stored in plain text. Use fictional data only.

## Run locally

From the repository root, run the simulation with Python 3.7 or newer. It uses only the standard library and writes `medical_chain.json` in the current directory.

```sh
python3 "Block Chains/MedicalChain-style.py"
```

To serve the same sample as the live explorer, run the following commands and open [localhost:8000](http://localhost:8000).

```sh
cp "Block Chains/medical_chain.json" public/chain.json
python3 -m http.server 8000 --directory public
```

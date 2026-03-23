"use client";
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { AnchorProvider, Program, utils } from '@coral-xyz/anchor';
import { idl, programId } from '../anchor';
import { useState } from 'react';
import { PublicKey } from '@solana/web3.js';
export default function Home() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const [status, setStatus] = useState("Esperando conexión...");

  const initializePlayer = async () => {
    if (!publicKey) return alert("¡Conecta tu wallet primero!");
    
    try {
      setStatus("Iniciando transacción...");
     const provider = new AnchorProvider(connection, useWallet() as any, { preflightCommitment: 'processed' });
      const program = new Program(idl as any, provider);

      // Generamos el PDA para el jugador (igual que en Rust)
      const [playerPda] = PublicKey.findProgramAddressSync(
  [Buffer.from("player"), publicKey.toBuffer()],
  programId
);

      const tx = await program.methods
        .initializePlayer()
        .accounts({
          player: playerPda,
          user: publicKey,
        })
        .transaction();

      const signature = await sendTransaction(tx, connection);
      setStatus("¡Jugador creado! Firma: " + signature.slice(0, 8));
    } catch (error) {
      console.error(error);
      setStatus("Error al crear jugador.");
    }
  };

  return (
    <main style={{ backgroundColor: '#0f172a', color: 'white', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
      <h1 style={{ fontSize: '3rem', color: '#14F195', marginBottom: '10px' }}>MathQuest</h1>
      <p style={{ marginBottom: '30px', color: '#94a3b8' }}>{status}</p>

      <div style={{ marginBottom: '40px' }}>
        <WalletMultiButton />
      </div>

      {publicKey && (
        <div style={{ padding: '20px', border: '2px solid #334155', borderRadius: '15px', textAlign: 'center', backgroundColor: '#1e293b' }}>
          <h2 style={{ marginBottom: '20px' }}>Tablero de Control</h2>
          <button 
            onClick={initializePlayer}
            style={{ backgroundColor: '#9945FF', color: 'white', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', border: 'none', fontWeight: 'bold', fontSize: '1rem' }}
          >
            Registrar Nuevo Jugador
          </button>
        </div>
      )}
    </main>
  );
}

import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SubHeader } from '../components/SubHeader';

export const SupportView = () => {
  const { setCurrentView } = useGame();
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: 'Olá, mineiro! Sou a IA de suporte do Duel Mining. Como te posso ajudar hoje? Podes perguntar sobre "depósito", "levantamento", "taxas" ou pedir um "assistente humano".' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = () => {
    if (!input.trim()) return;
    const newMsg = { id: Date.now(), sender: 'user', text: input };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = 'Desculpa, não compreendi. Podes reformular ou pedir para falar com um "humano"?';
      const lowerInput = input.toLowerCase();
      
      if (lowerInput.includes('depósito') || lowerInput.includes('depositar')) {
        reply = 'Os depósitos em USD são instantâneos (simulados nesta fase MVP). Usa a aba Carteira para adicionares fundos!';
      } else if (lowerInput.includes('saque') || lowerInput.includes('levantamento')) {
        reply = 'Os levantamentos exigem um saldo mínimo de 10 USD e a tua Senha Financeira configurada. Neste MVP, a funcionalidade real está desativada.';
      } else if (lowerInput.includes('taxa') || lowerInput.includes('taxas') || lowerInput.includes('fee')) {
        reply = 'Temos uma taxa de 10% nas apostas das partidas, que é redistribuída. A compra de MPH tem 2% de taxa, e a venda tem 0%!';
      } else if (lowerInput.includes('humano') || lowerInput.includes('atendente') || lowerInput.includes('pessoa')) {
        reply = 'A transferir para a nossa equipa de suporte humano... 🎧 (Simulação: Fila atual de 2 pessoas. Num ambiente real, um assistente assumiria o chat).';
      }

      setMessages(prev => [...prev, { id: Date.now()+1, sender: 'bot', text: reply }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="mt-4 animate-in fade-in pb-10 flex flex-col h-[calc(100vh-160px)]">
      <SubHeader title="Suporte Online" onBack={() => setCurrentView('menu')} />
      
      <div className="flex-1 bg-[#18181b] rounded-2xl border border-white/5 p-4 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                msg.sender === 'user' 
                  ? 'bg-purple-600 text-white rounded-br-sm shadow-lg shadow-purple-600/20' 
                  : 'bg-[#27272a] text-gray-200 border border-white/5 rounded-bl-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-[#27272a] border border-white/5 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1 items-center">
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-4 flex items-center gap-2">
          <input 
            type="text" 
            placeholder="Escreve a tua mensagem..." 
            className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-purple-500 transition-colors"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            className="p-3 bg-purple-600 hover:bg-purple-500 transition-colors rounded-xl flex items-center justify-center text-white shadow-lg shadow-purple-600/30"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

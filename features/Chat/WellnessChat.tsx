
import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Chat } from '@google/genai';
import { useUserProfile } from '../../hooks/useUserProfile';
import { createChat } from '../../services/geminiService';
import { logChatTurn } from '../../services/trackingService';
import { ChatMessage } from '../../types';

const LOCAL_STORAGE_KEY = 'nutripulse-wellness-chat-history';

// Component for individual message bubble
const MessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 animate-fade-in`}>
      <div
        className={`max-w-prose p-3 rounded-xl shadow ${
          isUser
            ? 'bg-emerald-600 text-white rounded-br-none'
            : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none'
        }`}
        style={{ whiteSpace: 'pre-wrap' }} // To respect newlines from the model
      >
        {message.content}
      </div>
    </div>
  );
};

// Component for typing indicator
const TypingIndicator: React.FC = () => (
  <div className="flex justify-start mb-4 animate-fade-in">
    <div className="bg-slate-200 dark:bg-slate-700 p-3 rounded-xl rounded-bl-none shadow">
      <div className="flex items-center space-x-1.5">
        <span className="h-2 w-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-dot-pulse [animation-delay:-0.3s]"></span>
        <span className="h-2 w-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-dot-pulse [animation-delay:-0.15s]"></span>
        <span className="h-2 w-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-dot-pulse"></span>
      </div>
    </div>
  </div>
);


const WellnessChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { profile, addMossMiles } = useUserProfile();
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // **LOAD HISTORY**: This effect runs once when the component mounts.
  // It checks localStorage for a saved chat history. If found, it loads the messages
  // into the UI and also passes them to the `createChat` service to give the AI
  // the full context of the previous conversation.
  useEffect(() => {
    if (profile) {
      let initialMessages: ChatMessage[] = [];
      let historyToLoad: ChatMessage[] = [];

      // Attempt to load and parse the saved chat history.
      try {
        const savedHistory = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedHistory) {
          const parsedHistory = JSON.parse(savedHistory);
          if (Array.isArray(parsedHistory) && parsedHistory.length > 0) {
            historyToLoad = parsedHistory; // History to pass to the AI for context
            initialMessages = parsedHistory; // History to display in the UI
          }
        }
      } catch (error) {
        console.error("Failed to load chat history:", error);
        localStorage.removeItem(LOCAL_STORAGE_KEY); // Clear corrupted data
      }

      // If no history exists, create a default welcome message.
      if (initialMessages.length === 0) {
        initialMessages = [
          { role: 'model', content: `Hi ${profile.name}! I'm your NutriPulse AI assistant. How can I help you with your goal of "${profile.goal}" today?` }
        ];
      }
      
      // Initialize the chat service with the loaded history for conversational context.
      chatRef.current = createChat(profile, historyToLoad);
      setMessages(initialMessages);
    }
  }, [profile]);

  // **SAVE HISTORY**: This effect runs every time the `messages` state changes.
  // It saves the entire current conversation to localStorage, ensuring that if the
  // user leaves and comes back, their chat history will be preserved.
  useEffect(() => {
    // Avoid saving the initial welcome message alone before any user interaction.
    if (messages.length > 1) {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(messages));
      } catch (error) {
        console.error("Failed to save chat history:", error);
      }
    }
  }, [messages]);


  // Auto-scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || !chatRef.current || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);
    
    // Placeholder for model's response to start streaming into
    setMessages(prev => [...prev, { role: 'model', content: '' }]);

    try {
      // The `chat` instance in chatRef already holds the conversation history.
      // The sendMessageStream method automatically handles passing the context to the API.
      const stream = await chatRef.current.sendMessageStream({ message: userMessage.content });

      let fullResponse = '';
      for await (const chunk of stream) {
        const chunkText = chunk.text;
        fullResponse += chunkText;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content = fullResponse;
          return newMessages;
        });
      }

      // After stream is complete
      logChatTurn({
        userMessage: currentInput,
        modelMessage: fullResponse,
        userId: profile.name, // Using name as a mock user ID
      });
      addMossMiles(1);

    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: ChatMessage = { role: 'model', content: 'Sorry, something went wrong. Please try again.' };
      setMessages(prev => {
          const newMessages = [...prev];
          // Replace the empty model message with the error
          newMessages[newMessages.length - 1] = errorMessage;
          return newMessages;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-220px)] max-w-4xl mx-auto bg-white dark:bg-slate-800 rounded-lg shadow-lg">
      <div className="flex-1 p-6 overflow-y-auto">
        {messages.map((msg, index) => (
          <MessageBubble key={index} message={msg} />
        ))}
        {isLoading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center space-x-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything about wellness..."
            disabled={isLoading}
            className="flex-1 p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 transition duration-150 ease-in-out disabled:opacity-50 resize-none"
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-emerald-600 text-white font-bold py-3 px-5 rounded-md hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 dark:focus:ring-offset-slate-800 disabled:bg-slate-400 disabled:dark:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/20"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default WellnessChat;
import { useState, useRef, useEffect } from "react";
import { useConversations, useCreateConversation, useConversation } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Send, Bot, User, Plus, Loader2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export default function ChatPage() {
  const { data: conversations, isLoading: loadingConvos } = useConversations();
  const { mutateAsync: createConversation } = useCreateConversation();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  
  // Auto-select first conversation
  useEffect(() => {
    if (conversations?.length && !selectedId) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  const handleNewChat = async () => {
    const newConvo = await createConversation(`New Chat ${format(new Date(), "MMM d")}`);
    setSelectedId(newConvo.id);
  };

  return (
    <div className="h-[calc(100vh-100px)] md:h-[calc(100vh-64px)] -m-4 md:-m-8 flex">
      {/* Sidebar List */}
      <div className="w-80 border-r bg-card flex flex-col hidden md:flex">
        <div className="p-4 border-b">
          <Button onClick={handleNewChat} className="w-full bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" /> New Chat
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {loadingConvos && <div className="p-4 text-center text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin mx-auto" /></div>}
            {conversations?.map((conv: any) => (
              <button
                key={conv.id}
                onClick={() => setSelectedId(conv.id)}
                className={cn(
                  "w-full text-left px-3 py-3 rounded-lg text-sm transition-colors flex items-center gap-3",
                  selectedId === conv.id ? "bg-secondary/30 text-foreground font-medium" : "text-muted-foreground hover:bg-gray-100"
                )}
              >
                <MessageSquare className="w-4 h-4" />
                <span className="truncate">{conv.title}</span>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-background">
        {selectedId ? (
          <ChatWindow conversationId={selectedId} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
            <div className="bg-card p-6 rounded-full shadow-lg mb-4">
              <Bot className="w-12 h-12 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-foreground">AI Health Assistant</h3>
            <p className="max-w-md mt-2">I can help you create meal plans, explain exercises, or answer nutrition questions.</p>
            <Button onClick={handleNewChat} className="mt-6 md:hidden">Start New Chat</Button>
          </div>
        )}
      </div>
    </div>
  );
}

function ChatWindow({ conversationId }: { conversationId: number }) {
  const { data: conversation, isLoading } = useConversation(conversationId);
  const [input, setInput] = useState("");
  const [streamingContent, setStreamingContent] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isSending, setIsSending] = useState(false);

  // Sync messages when conversation loads
  useEffect(() => {
    if (conversation?.messages) {
      setMessages(conversation.messages);
      // If there are messages but they weren't showing, this sync will fix it
    }
  }, [conversation]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;

    const userMsg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsSending(true);
    setStreamingContent("");

    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMsg.content }),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to send");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) return;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n\n");
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                setStreamingContent(prev => prev + data.content);
              }
              if (data.done) {
                setMessages(prev => {
                  const lastMsg = prev[prev.length - 1];
                  if (lastMsg?.role === "assistant") {
                    return [...prev.slice(0, -1), { role: "assistant", content: lastMsg.content + streamingContent + (data.content || "") }];
                  }
                  return [...prev, { role: "assistant", content: streamingContent + (data.content || "") }];
                });
                setStreamingContent("");
                setIsSending(false);
              }
            } catch (e) {
              console.error("Error parsing SSE line:", line, e);
            }
          }
        }
      }
    } catch (err) {
      console.error(err);
      setIsSending(false);
    }
  };

  if (isLoading) return <div className="flex-1 flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <>
      <div className="p-4 border-b bg-card flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-semibold text-sm">{conversation?.title}</h2>
            <div className="text-xs text-green-600 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Online
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}>
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary mt-1">
                <Bot className="w-5 h-5" />
              </div>
            )}
            <div className={cn(
              "p-4 rounded-2xl max-w-[80%] text-sm leading-relaxed shadow-sm whitespace-pre-wrap",
              msg.role === "user" 
                ? "bg-primary text-primary-foreground rounded-br-none" 
                : "bg-card border rounded-tl-none text-card-foreground"
            )}>
              {msg.content}
            </div>
            {msg.role === "user" && (
               <div className="w-8 h-8 rounded-full bg-secondary/50 flex items-center justify-center flex-shrink-0 text-foreground mt-1">
                 <User className="w-5 h-5" />
               </div>
            )}
          </div>
        ))}
        {streamingContent && (
          <div className="flex gap-3 justify-start">
             <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary mt-1">
                <Bot className="w-5 h-5" />
              </div>
            <div className="bg-card border p-4 rounded-2xl rounded-tl-none max-w-[80%] text-sm leading-relaxed shadow-sm whitespace-pre-wrap text-card-foreground">
              {streamingContent}
              <span className="inline-block w-2 h-4 ml-1 bg-primary/50 animate-pulse align-middle" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-card border-t">
        <form onSubmit={handleSubmit} className="flex gap-2 max-w-3xl mx-auto">
          <Input 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder="Ask for advice..." 
            className="flex-1 rounded-full border-border bg-background focus:ring-primary h-12 px-6"
            disabled={isSending}
          />
          <Button 
            type="submit" 
            size="icon" 
            className="rounded-full h-12 w-12 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
            disabled={!input.trim() || isSending}
          >
            {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </Button>
        </form>
      </div>
    </>
  );
}

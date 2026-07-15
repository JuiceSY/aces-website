import { MessageCircle } from 'lucide-react';

interface ChatButtonProps {
  onPageChange: (page: string) => void;
}

export default function ChatButton({ onPageChange }: ChatButtonProps) {
  const handleClick = () => {
    onPageChange('contact');
  };

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-aces-black rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-300 hover:bg-aces-green hover:scale-110 hover:shadow-xl"
      aria-label="Go to contact page"
    >
      <MessageCircle className="w-6 h-6" />
    </button>
  );
}

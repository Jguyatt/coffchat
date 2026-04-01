export type CoffeeChat = {
  id: string;
  createdAt: string;
  name: string;
  company: string;
  role: string;
  chatDate: string;
  location: string;
  notes: string;
};

export const STORAGE_KEY = "coffee-chats-v1";

export function sortChatsByDate(chats: CoffeeChat[]): CoffeeChat[] {
  return [...chats].sort(
    (a, b) => new Date(b.chatDate).getTime() - new Date(a.chatDate).getTime()
  );
}

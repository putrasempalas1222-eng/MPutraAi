import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, collection, getDocs, query, orderBy } from "firebase/firestore";
import { ChatSession, Message } from "../types";

const firebaseConfig = {
  apiKey: "AIzaSyCMdkeIeIQToOSwO6zRj04rbAvZaI2A5KE",
  authDomain: "play-integrity-2adpr7x4a8xhyex.firebaseapp.com",
  databaseURL: "https://play-integrity-2adpr7x4a8xhyex-default-rtdb.firebaseio.com",
  projectId: "play-integrity-2adpr7x4a8xhyex",
  storageBucket: "play-integrity-2adpr7x4a8xhyex.firebasestorage.app",
  messagingSenderId: "520643585460",
  appId: "1:520643585460:web:8fca11aa17ac027cdf3ee1",
  measurementId: "G-M0ZB0W59H2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// --- Firestore Helpers ---

export const saveChatSession = async (userId: string, sessionId: string, title: string, messages: Message[]) => {
  try {
    const sessionRef = doc(db, `users/${userId}/chats/${sessionId}`);
    
    // Convert Date objects to ISO strings and strip large base64 data to prevent Firestore quota issues
    const serializedMessages = messages.map(msg => {
      const serializedMsg: any = {
        ...msg,
        timestamp: msg.timestamp.toISOString()
      };

      if (msg.attachments) {
        serializedMsg.attachments = msg.attachments.map(att => ({
          id: att.id,
          name: att.name,
          mimeType: att.mimeType
          // Intentionally omitting 'data' (base64) to save Firestore space
        }));
      }

      return serializedMsg;
    });

    await setDoc(sessionRef, {
      id: sessionId,
      title,
      updatedAt: new Date().toISOString(),
      messages: serializedMessages
    });
  } catch (error) {
    console.error("Error saving chat session:", error);
  }
};

export const getUserChatHistory = async (userId: string): Promise<ChatSession[]> => {
  try {
    const chatsRef = collection(db, `users/${userId}/chats`);
    const q = query(chatsRef, orderBy("updatedAt", "desc"));
    const querySnapshot = await getDocs(q);
    
    const history: ChatSession[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      
      // Deserialize ISO strings back to Date objects
      const deserializedMessages = (data.messages || []).map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));

      history.push({
        id: data.id,
        title: data.title,
        updatedAt: data.updatedAt,
        messages: deserializedMessages
      });
    });
    
    return history;
  } catch (error) {
    console.error("Error fetching chat history:", error);
    return [];
  }
};

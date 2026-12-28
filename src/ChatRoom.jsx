import { useState, useEffect } from 'react';
import { db, auth } from './firebase';
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp, where } from 'firebase/firestore';

export default function ChatRoom() {
  // State to hold our array of messages, and the current text in the input box
  const [messages, setMessages] = useState([]);
  const [formValue, setFormValue] = useState('');
  const [room, setRoom] = useState('General');

  // 1. THE REAL-TIME LISTENER (Reading Data)
  useEffect(() => {
    // Point to our 'messages' collection
    const messagesRef = collection(db, 'messages');
    // Ask for the last 25 messages, ordered by time
    // Listen to the active room only
    const q = query(
      messagesRef, 
      where('room', '==', room), 
      orderBy('createdAt', 'asc'), 
      limit(25)
    );

    // Listen for any changes to that query
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(fetchedMessages); // Update the UI instantly
    });

    // Cleanup the listener when the component unmounts
    return () => unsubscribe();
  }, []);

  // 2. SENDING A MESSAGE (Writing Data)
  const sendMessage = async (e) => {
    e.preventDefault(); // Prevents the page from refreshing when you submit the form

    const { uid, displayName } = auth.currentUser;

    // Push a new document to the 'messages' collection
    await addDoc(collection(db, 'messages'), {
      text: formValue,
      createdAt: serverTimestamp(),
      uid: uid,
      displayName: displayName,
      room: room // <--- Added the room tag
    });

    setFormValue(''); // Clear the input box after sending
  };

  // 3. THE UI RENDERING
  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', border: '1px solid #ccc', padding: '20px' }}>
    
    <div style={{ marginBottom: '20px' }}>
      <button onClick={() => setRoom('General')} disabled={room === 'General'}>General</button>
      <button onClick={() => setRoom('Development')} disabled={room === 'Development'}>Development</button>
      <button onClick={() => setRoom('Off-Topic')} disabled={room === 'Off-Topic'}>Off-Topic</button>
      <h3 style={{ marginTop: '10px' }}>Current Channel: #{room}</h3>
    </div>
    
    <div style={{ height: '400px', overflowY: 'scroll', marginBottom: '20px', borderBottom: '1px solid #eee' }}>
        {messages.map(msg => (
          <div key={msg.id} style={{ marginBottom: '10px' }}>
            <strong>{msg.displayName || 'Unknown'}: </strong>
            <span>{msg.text}</span>
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} style={{ display: 'flex' }}>
        <input 
          value={formValue} 
          onChange={(e) => setFormValue(e.target.value)} 
          placeholder="Say something nice" 
          style={{ flexGrow: 1, marginRight: '10px', padding: '10px' }}
        />
        <button type="submit" disabled={!formValue}>Send</button>
      </form>
    </div>
  );
}
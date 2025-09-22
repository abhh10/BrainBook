import { useAuth } from './AuthContext';
import { auth } from './firebase';
import Upload from './Upload';
import Query from './query'; // import Query

export default function Home() {
  const { currentUser } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 p-8 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-4">Welcome, {currentUser.email}</h1>
      <p className="mb-6">This is your BrainBook home.</p>

      {/* Upload component */}
      <Upload />

      {/* Add some spacing */}
      <div className="my-10 w-full max-w-md border-t border-gray-300"></div>

      {/* Query component below upload */}
      <Query />

      <button
        onClick={() => auth.signOut()}
        className="mt-10 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
      >
        Sign Out
      </button>
    </div>
  );
}

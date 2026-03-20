export default function About() {
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">About Assam-Guwahati Teer</h1>
        
        <div className="prose prose-red max-w-none text-gray-700 space-y-6">
          <p className="text-lg leading-relaxed">
            Assam-Guwahati Teer is a traditional archery-based lottery game played in Assam, India. It is organized by local archery clubs and associations.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">How the Game Works</h2>
          <p>
            The game is played daily from Monday to Saturday. Sundays are holidays. The game consists of two rounds:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>First Round (FR):</strong> Played at around 3:45 PM. Fifty archers shoot 30 arrows each at a target.</li>
            <li><strong>Second Round (SR):</strong> Played at around 4:45 PM. Fifty archers shoot 20 arrows each at a target.</li>
          </ul>

          <p>
            The result is determined by the last two digits of the total number of arrows that hit the target. For example, if 1,056 arrows hit the target, the winning number is 56.
          </p>

          <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Betting System</h2>
          <p>
            People place bets on numbers ranging from 00 to 99. If a person correctly predicts the number for the First Round, they win ₹80 for every ₹1 bet. If they correctly predict the Second Round number, they win ₹60 for every ₹1 bet. If they correctly predict both rounds (known as a "Forecast"), they win ₹4,000 for every ₹1 bet.
          </p>

          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mt-8 rounded-r-lg">
            <h3 className="text-lg font-medium text-yellow-800 mb-2">Disclaimer</h3>
            <p className="text-sm text-yellow-700">
              This website is for informational purposes only. We provide the latest results, common numbers, and previous records for the convenience of the public. We do not promote, encourage, or facilitate gambling or betting in any form. Please play responsibly and within the legal boundaries of your jurisdiction.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

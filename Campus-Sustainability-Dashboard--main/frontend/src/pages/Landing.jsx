import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Landing = () => {
  const { currentUser } = useAuth();

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-green-50 to-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="md:flex md:items-center md:justify-between">
            <div className="md:w-1/2 md:pr-8">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                Make Your Campus <span className="text-primary">Sustainable</span>
              </h1>
              <p className="mt-4 text-xl text-gray-600">
                Join our community of eco-conscious students making a difference on campus. Track your sustainability efforts, participate in challenges, and earn rewards.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0">
                {currentUser ? (
                  <Link to="/dashboard" className="btn-primary text-center">
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn-primary text-center">
                      Get Started
                    </Link>
                    <Link to="/login" className="btn-outline text-center">
                      Login
                    </Link>
                  </>
                )}
              </div>
            </div>
            <div className="mt-10 md:mt-0 md:w-1/2">
              <img 
                src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1740&q=80" 
                alt="Students working on sustainability project" 
                className="rounded-lg shadow-xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              Our platform makes it easy to track your sustainability efforts and make a positive impact on campus.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-green-50 rounded-lg p-6 text-center">
              <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary text-white">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Complete Challenges</h3>
              <p className="mt-2 text-gray-600">
                Participate in sustainability challenges designed to reduce your environmental footprint on campus.
              </p>
            </div>

            <div className="bg-green-50 rounded-lg p-6 text-center">
              <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary text-white">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Track Progress</h3>
              <p className="mt-2 text-gray-600">
                Monitor your sustainability metrics and see your impact grow over time with detailed analytics.
              </p>
            </div>

            <div className="bg-green-50 rounded-lg p-6 text-center">
              <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary text-white">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v13m0-13V6a4 4 0 118 0v7m-4 0h-4" />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Earn Rewards</h3>
              <p className="mt-2 text-gray-600">
                Earn points and badges for your sustainability efforts and redeem them for campus rewards.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-primary py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold text-white">1,200+</p>
              <p className="mt-2 text-lg text-green-100">Active Students</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-white">150+</p>
              <p className="mt-2 text-lg text-green-100">Sustainability Challenges</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-white">5,000+</p>
              <p className="mt-2 text-lg text-green-100">Kg CO2 Saved</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-green-50 rounded-lg shadow-lg overflow-hidden">
            <div className="px-6 py-12 md:py-16 md:px-12 md:flex md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                  Ready to make a difference?
                </h2>
                <p className="mt-3 text-lg text-gray-600">
                  Join our community of eco-conscious students today.
                </p>
              </div>
              <div className="mt-8 md:mt-0">
                {currentUser ? (
                  <Link to="/dashboard" className="btn-primary">
                    Go to Dashboard
                  </Link>
                ) : (
                  <Link to="/register" className="btn-primary">
                    Sign Up Now
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
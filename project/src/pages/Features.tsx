import { motion } from 'framer-motion';
import { Brain, Camera, BarChart3, Zap, Shield, Globe, Sparkles, Target, Layers } from 'lucide-react';

export default function Features() {
  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Detection',
      description: 'Advanced neural networks trained on millions of facial expressions for unparalleled accuracy.',
      details: [
        'Deep learning algorithms',
        'Real-time processing',
        '7 core emotions detected',
        'Continuous model improvements'
      ]
    },
    {
      icon: Camera,
      title: 'Real-Time Analysis',
      description: 'Instant emotion detection with ultra-low latency processing for seamless user experience.',
      details: [
        'Sub-50ms response time',
        'Live webcam integration',
        'Multiple face detection',
        'High frame rate support'
      ]
    },
    {
      icon: BarChart3,
      title: 'Advanced Analytics',
      description: 'Comprehensive dashboards and insights to track emotion patterns and trends over time.',
      details: [
        'Interactive charts',
        'Historical data tracking',
        'Custom date ranges',
        'Export capabilities'
      ]
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Optimized infrastructure ensures rapid processing without compromising on accuracy.',
      details: [
        'Edge computing support',
        'Global CDN delivery',
        'Efficient algorithms',
        'Scalable architecture'
      ]
    },
    {
      icon: Shield,
      title: 'Privacy First',
      description: 'Your data security is our priority with end-to-end encryption and strict privacy controls.',
      details: [
        'No data storage',
        'Local processing option',
        'GDPR compliant',
        'Enterprise security'
      ]
    },
    {
      icon: Globe,
      title: 'Universal Access',
      description: 'Works seamlessly across all devices and platforms with responsive design.',
      details: [
        'Cross-platform support',
        'Mobile optimized',
        'Web-based access',
        'API integration'
      ]
    },
    {
      icon: Sparkles,
      title: 'High Accuracy',
      description: 'Industry-leading 99.8% accuracy rate in emotion detection and classification.',
      details: [
        'Validated models',
        'Peer-reviewed research',
        'Continuous testing',
        'Quality assurance'
      ]
    },
    {
      icon: Target,
      title: 'Precision Tracking',
      description: 'Fine-grained emotion analysis with confidence scores for each detection.',
      details: [
        'Confidence metrics',
        'Micro-expression detection',
        'Emotion intensity levels',
        'Detailed reporting'
      ]
    },
    {
      icon: Layers,
      title: 'Multi-Modal Input',
      description: 'Support for various input sources including images, video streams, and live cameras.',
      details: [
        'Image upload',
        'Video analysis',
        'Webcam streaming',
        'Batch processing'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-block mb-6 px-6 py-3 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full"
          >
            <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              Advanced Capabilities
            </span>
          </motion.div>

          <h1 className="text-5xl sm:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Powerful Features
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Discover the cutting-edge technology and comprehensive features that make EmoVision AI
            the most advanced emotion detection platform available.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group relative"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
                <div className="relative h-full bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-2xl transition-all">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <Icon className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>

                  <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                    {feature.description}
                  </p>

                  <ul className="space-y-2">
                    {feature.details.map((detail, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <div className="w-1.5 h-1.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"></div>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white"
        >
          <h2 className="text-4xl font-bold mb-4">Ready to Experience the Future?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of users leveraging emotion intelligence to transform their interactions
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.3)' }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 text-lg font-semibold text-blue-600 bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all"
            >
              Start Free Trial
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 text-lg font-semibold text-white border-2 border-white rounded-xl hover:bg-white/10 transition-all"
            >
              View Documentation
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

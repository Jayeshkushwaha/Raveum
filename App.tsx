import React, { useState, useRef, useEffect } from 'react'
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View, Image, TouchableOpacity, Alert, Linking, Dimensions, Animated, PanResponder } from 'react-native'

// Swipeable Testimonial Card Component
const SwipeableTestimonialCard = ({ testimonials, currentIndex, onIndexChange }: any) => {
  const screenWidth = Dimensions.get('window').width
  const pan = useRef(new Animated.ValueXY()).current
  const [localIndex, setLocalIndex] = useState(currentIndex)

  useEffect(() => {
    setLocalIndex(currentIndex)
  }, [currentIndex])

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) => {
        return Math.abs(gesture.dx) > 5 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5
      },
      onPanResponderGrant: () => {
        pan.extractOffset()
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gesture) => {
        const threshold = screenWidth * 0.2
        const velocity = gesture.vx

        if (gesture.dx < -threshold || velocity < -0.5) {
          Animated.timing(pan, {
            toValue: { x: -screenWidth - 50, y: 0 },
            duration: 200,
            useNativeDriver: true
          }).start(() => {
            const newIndex = (localIndex + 1) % testimonials.length
            setLocalIndex(newIndex)
            onIndexChange(newIndex)
            pan.setValue({ x: 0, y: 0 })
          })
        } else if (gesture.dx > threshold || velocity > 0.5) {
          Animated.timing(pan, {
            toValue: { x: screenWidth + 50, y: 0 },
            duration: 200,
            useNativeDriver: true
          }).start(() => {
            const newIndex = (localIndex - 1 + testimonials.length) % testimonials.length
            setLocalIndex(newIndex)
            onIndexChange(newIndex)
            pan.setValue({ x: 0, y: 0 })
          })
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: true,
            friction: 7,
            tension: 40
          }).start()
        }
      }
    })
  ).current

  const currentTestimonial = testimonials[localIndex]

  return (
    <Animated.View
      style={[
        styles.testimonialCard,
        {
          transform: [{ translateX: pan.x }]
        }
      ]}
      {...panResponder.panHandlers}
    >
      <View style={styles.ratingRow}>
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={i} style={styles.starIcon}>
            <Text style={styles.starText}>★</Text>
          </View>
        ))}
        <Text style={styles.ratingText}>Based on appstore</Text>
      </View>
      <Text style={styles.testimonialText}>
        {currentTestimonial.text}
      </Text>
      <View style={styles.testimonialFooter}>
        <View>
          <Text style={styles.author}>{currentTestimonial.author}</Text>
          <Text style={styles.authorMeta}>{currentTestimonial.date}</Text>
        </View>
        <View style={styles.usFlag}>
          <Text style={styles.flagEmoji}>🇺🇸</Text>
        </View>
      </View>
    </Animated.View>
  )
}

// Swipeable Property Card Component
const SwipeablePropertyCard = ({ properties, currentIndex, onIndexChange }: any) => {
  const screenWidth = Dimensions.get('window').width
  const pan = useRef(new Animated.ValueXY()).current
  const [localIndex, setLocalIndex] = useState(currentIndex)
  const [isSwiping, setIsSwiping] = useState(false)

  useEffect(() => {
    setLocalIndex(currentIndex)
  }, [currentIndex])

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) => {
        return Math.abs(gesture.dx) > 5 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5
      },
      onPanResponderGrant: () => {
        setIsSwiping(true)
        pan.extractOffset()
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gesture) => {
        setIsSwiping(false)
        const threshold = screenWidth * 0.2
        const velocity = gesture.vx

        if (gesture.dx < -threshold || velocity < -0.5) {
          // Swipe left - next property
          Animated.timing(pan, {
            toValue: { x: -screenWidth - 50, y: 0 },
            duration: 200,
            useNativeDriver: true
          }).start(() => {
            const newIndex = (localIndex + 1) % properties.length
            setLocalIndex(newIndex)
            onIndexChange(newIndex)
            pan.setValue({ x: 0, y: 0 })
          })
        } else if (gesture.dx > threshold || velocity > 0.5) {
          // Swipe right - previous property
          Animated.timing(pan, {
            toValue: { x: screenWidth + 50, y: 0 },
            duration: 200,
            useNativeDriver: true
          }).start(() => {
            const newIndex = (localIndex - 1 + properties.length) % properties.length
            setLocalIndex(newIndex)
            onIndexChange(newIndex)
            pan.setValue({ x: 0, y: 0 })
          })
        } else {
          // Snap back
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: true,
            friction: 7,
            tension: 40
          }).start()
        }
      }
    })
  ).current

  const currentProperty = properties[localIndex]
  
  const rotate = pan.x.interpolate({
    inputRange: [-screenWidth / 2, 0, screenWidth / 2],
    outputRange: ['-5deg', '0deg', '5deg'],
    extrapolate: 'clamp'
  })

  const opacity = pan.x.interpolate({
    inputRange: [-screenWidth, 0, screenWidth],
    outputRange: [0.5, 1, 0.5],
    extrapolate: 'clamp'
  })

  return (
    <View style={styles.cardStackWrapper}>
      {/* Background stacked cards - exactly like screenshot */}
      <View style={[styles.cardShadow, styles.cardShadowBack2]} />
      <View style={[styles.cardShadow, styles.cardShadowBack1]} />
      
      {/* Active card with gesture */}
      <Animated.View
        style={[
          styles.card,
          {
            transform: [
              { translateX: pan.x },
              { rotate }
            ],
            opacity
          }
        ]}
        {...panResponder.panHandlers}
      >
        <Image source={{ uri: currentProperty.image }} style={styles.cardImage} resizeMode="cover" />
        
        {/* Dark gradient overlay */}
        <View style={styles.cardGradientOverlay} />
        
        {/* Early Access Badge */}
        <View style={styles.earlyBadgeWrapper}>
          <View style={styles.earlyBadge}>
            <Text style={styles.lightningEmoji}>⚡</Text>
            <Text style={styles.earlyText}>Early Access</Text>
          </View>
        </View>

        {/* Bottom Content */}
        <View style={styles.propertyInfo}>
          <View style={styles.propertyTextRow}>
            {/* Yellow Arrow CTA */}
            <View style={styles.yellowCTA}>
              <Text style={styles.arrowText}>↗</Text>
            </View>
            
            <View style={styles.propertyTextRight}>
              <Text style={styles.propertyName}>{currentProperty.title}</Text>
              <Text style={styles.propertyLoc}>{currentProperty.location}</Text>
              <Text style={styles.propertyAmount}>{currentProperty.price}</Text>
            </View>
          </View>

          {/* Bottom Metrics Bar */}
          <View style={styles.metricsBar}>
            {currentProperty.chips.map((chip: string, idx: number) => {
              const [value, label] = chip.split('\n')
              return (
                <React.Fragment key={idx}>
                  <View style={styles.metric}>
                    <Text style={styles.metricVal}>{value}</Text>
                    <Text style={styles.metricLbl}>{label}</Text>
                  </View>
                  {idx < currentProperty.chips.length - 1 && (
                    <View style={styles.verticalDivider} />
                  )}
                </React.Fragment>
              )
            })}
          </View>
        </View>
      </Animated.View>
    </View>
  )
}

const App = () => {
  // State for expand/collapse functionality
  const [expandedSections, setExpandedSections] = useState({
    howItWorks: false,
    discoverMore: false,
    yourFinances: false,
  })

  // State for carousel navigation
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [currentProperty, setCurrentProperty] = useState(0)
  // Track expanded rows for the first list (by index)
  const [expandedHowItWorksRows, setExpandedHowItWorksRows] = useState<number[]>([])

  // Sample data
  const testimonials = [
    {
      text: "This platform made investing so simple and seamless. I was able to explore opportunities, and start investing without ever needing to reach out for support.",
      author: "Jonathan Reyes",
      date: "September 25, 2025"
    },
    {
      text: "Raveum has transformed how I think about real estate investment. The fractional approach makes it accessible to everyone.",
      author: "Sarah Chen",
      date: "October 2, 2025"
    },
    {
      text: "Excellent platform with great returns. The transparency and ease of use is unmatched in the market.",
      author: "Michael Rodriguez",
      date: "October 8, 2025"
    }
  ]

  const properties = [
    {
      title: "Texoma Dialysis",
      location: "Sheram, TX",
      price: "$2,900,000",
      image: "https://images.unsplash.com/photo-1501183638710-841dd1904471?q=80&w=1400&auto=format&fit=crop",
      chips: ["8.25%\nCap Rate", "6 years\nHold Period", "8.25%\nRental Yield"]
    },
    {
      title: "Downtown Plaza",
      location: "Austin, TX",
      price: "$4,200,000",
      image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1400&auto=format&fit=crop",
      chips: ["7.8%\nCap Rate", "5 years\nHold Period", "7.8%\nRental Yield"]
    },
    {
      title: "Tech Campus",
      location: "Dallas, TX",
      price: "$5,500,000",
      image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1400&auto=format&fit=crop",
      chips: ["9.2%\nCap Rate", "7 years\nHold Period", "9.2%\nRental Yield"]
    }
  ]

  // Helper functions
  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const navigateTestimonial = (direction: 'next' | 'prev') => {
    if (direction === 'next') {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
    } else {
      setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)
    }
  }

  const navigateProperty = (direction: 'next' | 'prev') => {
    if (direction === 'next') {
      setCurrentProperty((prev) => (prev + 1) % properties.length)
    } else {
      setCurrentProperty((prev) => (prev - 1 + properties.length) % properties.length)
    }
  }

  const handleListPress = (item: { title: string; subtitle: string }) => {
    Alert.alert(item.title, item.subtitle, [
      { text: "Learn More", onPress: () => console.log(`Learn more about ${item.title}`) },
      { text: "Cancel", style: "cancel" }
    ])
  }

  const toggleHowRow = (idx: number) => {
    setExpandedHowItWorksRows(prev => {
      const exists = prev.includes(idx)
      if (exists) return prev.filter(i => i !== idx)
      return [...prev, idx]
    })
  }

  const handleFooterLink = (type: 'terms' | 'privacy') => {
    const urls = {
      terms: "https://raveum.com/terms",
      privacy: "https://raveum.com/privacy"
    }
    Linking.openURL(urls[type]).catch(() => {
      Alert.alert("Link", `${type} page would open here`)
    })
  }

  const currentTestimonialData = testimonials[currentTestimonial]

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.brand}>Raveum</Text>
          <View style={styles.headerIcons}>
            <View style={styles.headerIcon} />
            <View style={[styles.headerIcon, { marginLeft: 12 }]} />
            <View style={[styles.headerIcon, { marginLeft: 12, borderRadius: 12 }]} />
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>Invest in <Text style={styles.titleAccent}>LOS ANGLES</Text>{'\n'}from anywhere</Text>
        <Text style={styles.subtitle}>Learn more about raveum</Text>

        {/* How it works list (per-row expand/collapse) */}
        <View style={styles.listBlock}>
          {[
            { title: 'How it Works?', subtitle: 'Begin Your Investing Journey.', details: 'Our platform allows you to invest in premium US real estate with as little as $100. Simply browse properties, review details, and invest in fractional shares.' },
            { title: 'Why fractionalized U.S. Property?', subtitle: 'Smaller shares, bigger opportunities.', details: 'Fractional ownership breaks down expensive properties into affordable shares, giving you access to high-value real estate investments without the full cost.' },
            { title: 'Why Invest with Raveum?', subtitle: 'Secure global real estate.', details: 'We provide SEC-compliant investments with transparent reporting, professional property management, and regular dividend distributions.' },
          ].map((item, idx) => {
            const isExpanded = expandedHowItWorksRows.includes(idx)
            return (
              <View key={item.title}>
                <TouchableOpacity 
                  style={[styles.listItem, idx > 0 && styles.listItemDivider]} 
                  onPress={() => toggleHowRow(idx)}
                  onLongPress={() => handleListPress(item)}
                  delayLongPress={250}
                >
                  <View style={styles.listLeft}>
                    <View style={styles.bulletIcon} />
                    <View>
                      <Text style={styles.listTitle}>{item.title}</Text>
                      <Text style={styles.listSubtitle}>{item.subtitle}</Text>
                    </View>
                  </View>
                  <Text style={styles.chevron}>{isExpanded ? '−' : '›'}</Text>
                </TouchableOpacity>
                {isExpanded && (
                  <View style={styles.expandedContent}>
                    <Text style={styles.expandedText}>{item.details}</Text>
                  </View>
                )}
              </View>
            )
          })}
        </View>

        {/* Trending properties */}
        <View style={styles.sectionHeader}>
          <View style={styles.titleWithControls}>
            <Text style={styles.sectionTitle}>Trending properties</Text>
            <View style={styles.carouselControls}>
              <TouchableOpacity onPress={() => navigateProperty('prev')} style={styles.carouselButton}>
                <Text style={styles.carouselArrow}>‹</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigateProperty('next')} style={styles.carouselButton}>
                <Text style={styles.carouselArrow}>›</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <SwipeablePropertyCard 
          properties={properties} 
          currentIndex={currentProperty} 
          onIndexChange={setCurrentProperty}
        />

        {/* What our clients say */}
        <View style={styles.sectionHeader}>
          <View style={styles.titleWithControls}>
            <Text style={styles.sectionTitle}>What our clients say</Text>
            <View style={styles.carouselControls}>
              <TouchableOpacity onPress={() => navigateTestimonial('prev')} style={styles.carouselButton}>
                <Text style={styles.carouselArrow}>‹</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigateTestimonial('next')} style={styles.carouselButton}>
                <Text style={styles.carouselArrow}>›</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <SwipeableTestimonialCard 
          testimonials={testimonials} 
          currentIndex={currentTestimonial} 
          onIndexChange={setCurrentTestimonial}
        />

        {/* Discover more */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Discover more</Text>
            <TouchableOpacity onPress={() => toggleSection('discoverMore')}>
              <Text style={styles.expandToggle}>
                {expandedSections.discoverMore ? '−' : '+'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        {[
          { title: 'Articles', subtitle: 'Insights to guide your journey', details: 'Read our latest articles on real estate investment strategies, market trends, and portfolio management tips.' },
          { title: 'Wealth', subtitle: 'Dollar Earnings Secure Wealth', details: 'Learn how to build sustainable wealth through diversified real estate investments and compound returns.' },
          { title: 'Safe Investment', subtitle: 'See our Security Measures', details: 'Understand our comprehensive security protocols, regulatory compliance, and investor protection measures.' },
        ].map((item, idx) => (
          <TouchableOpacity 
            key={item.title} 
            style={styles.featureRow}
            onPress={() => Alert.alert(item.title, item.details)}
          >
            <View>
              <Text style={styles.featureTitle}>{item.title}</Text>
              <Text style={styles.featureSubtitle}>{item.subtitle}</Text>
              {expandedSections.discoverMore && (
                <Text style={styles.featureDetails}>{item.details}</Text>
              )}
            </View>
            <View style={styles.illustration} />
          </TouchableOpacity>
        ))}

        {/* Your finances */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Your finances</Text>
            <TouchableOpacity onPress={() => toggleSection('yourFinances')}>
              <Text style={styles.expandToggle}>
                {expandedSections.yourFinances ? '−' : '+'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        {[
          { title: 'Investments', subtitle: 'See all of your investments', details: 'Track all your property investments, view performance metrics, and monitor portfolio growth over time.' },
          { title: 'Dividends & Yields', subtitle: 'Track your earnings & returns', details: 'Monitor your rental income, dividend distributions, and yield performance across all investments.' },
          { title: 'My Portfolio', subtitle: 'Your investments at a glance', details: 'Get a comprehensive overview of your investment portfolio with detailed analytics and performance insights.' },
        ].map((item, idx) => (
          <TouchableOpacity 
            key={item.title} 
            style={styles.featureRow}
            onPress={() => Alert.alert(item.title, item.details)}
          >
            <View>
              <Text style={styles.featureTitle}>{item.title}</Text>
              <Text style={styles.featureSubtitle}>{item.subtitle}</Text>
              {expandedSections.yourFinances && (
                <Text style={styles.featureDetails}>{item.details}</Text>
              )}
            </View>
            <View style={styles.illustration} />
          </TouchableOpacity>
        ))}

        {/* Footer */}
        <View style={styles.footerLinks}>
          <Text style={styles.footerText}>View our </Text>
          <TouchableOpacity onPress={() => handleFooterLink('terms')}>
            <Text style={styles.footerLink}>terms of services</Text>
          </TouchableOpacity>
          <Text style={styles.footerText}> and </Text>
          <TouchableOpacity onPress={() => handleFooterLink('privacy')}>
            <Text style={styles.footerLink}>privacy policy</Text>
          </TouchableOpacity>
          <Text style={styles.footerText}>.</Text>
        </View>
        <View style={styles.badgesRow}>
          {['Kotak Mahindra Partner', 'SEC & RBI Compliant', '100% Secure'].map(t => (
            <TouchableOpacity key={t} style={styles.badge} onPress={() => Alert.alert('Compliance', `${t} - Learn more about our compliance standards`)}>
              <Text style={styles.badgeText}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default App

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { padding: 16, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  brand: { fontSize: 20, fontWeight: '700', color: '#2459f5' },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  headerIcon: { width: 24, height: 24, backgroundColor: '#E9EEF9', borderRadius: 6 },
  title: { fontSize: 28, fontWeight: '800', color: '#0b1220', lineHeight: 34 },
  titleAccent: { color: '#2e60ff' },
  subtitle: { color: '#7a869a', marginTop: 8 },

  listBlock: { backgroundColor: '#fff', borderRadius: 12, marginTop: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#eef0f4' },
  listItem: { paddingVertical: 14, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  listItemDivider: { borderTopWidth: 1, borderTopColor: '#eef0f4' },
  listLeft: { flexDirection: 'row', alignItems: 'center' },
  bulletIcon: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#eff6ff', marginRight: 12 },
  listTitle: { fontSize: 15, fontWeight: '700', color: '#0b1220' },
  listSubtitle: { fontSize: 12, color: '#7a869a', marginTop: 2 },
  chevron: { fontSize: 22, color: '#9aa4b2' },

  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0b1220' },
  titleWithControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  
  // Swipeable Card Styles - Portrait Orientation
  cardStackWrapper: { 
    height: 520, 
    marginBottom: 12, 
    position: 'relative',
    paddingTop: 40
  },
  cardShadow: { 
    position: 'absolute', 
    height: 460, 
    backgroundColor: '#d6e1f7', 
    borderRadius: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3
  },
  cardShadowBack2: { 
    top: 40, 
    left: 20, 
    right: 20,
    backgroundColor: '#c8d5f0'
  },
  cardShadowBack1: { 
    top: 20, 
    left: 10, 
    right: 10,
    backgroundColor: '#d6e1f7'
  },
  card: { 
    position: 'absolute', 
    top: 0,
    left: 0,
    right: 0,
    height: 460, 
    backgroundColor: '#1a1a1a', 
    borderRadius: 24, 
    overflow: 'hidden', 
    shadowColor: '#000', 
    shadowOpacity: 0.25, 
    shadowRadius: 16, 
    shadowOffset: { width: 0, height: 8 }, 
    elevation: 10
  },
  cardImage: { 
    width: '100%', 
    height: '100%',
    position: 'absolute'
  },
  cardGradientOverlay: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    height: '45%', 
    backgroundColor: 'rgba(0,0,0,0.6)'
  },
  
  // Early Access Badge - Fixed Layout
  earlyBadgeWrapper: { 
    position: 'absolute', 
    top: 18, 
    left: 18, 
    right: 18,
    zIndex: 10
  },
  earlyBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    alignSelf: 'flex-start', 
    backgroundColor: '#e8f5e9', 
    paddingLeft: 10,
    paddingRight: 14, 
    paddingVertical: 8, 
    borderRadius: 22, 
    borderWidth: 1.5, 
    borderColor: '#81c784',
    gap: 6
  },
  lightningEmoji: { 
    fontSize: 16,
    lineHeight: 18
  },
  earlyText: { 
    fontSize: 14, 
    fontWeight: '700', 
    color: '#2e7d32',
    lineHeight: 18
  },
  
  // Property Info at Bottom
  propertyInfo: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    padding: 20,
    paddingBottom: 22
  },
  propertyTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18
  },
  propertyTextRight: {
    flex: 1,
    paddingLeft: 12
  },
  propertyName: { 
    fontSize: 26, 
    fontWeight: '800', 
    color: '#fff', 
    marginBottom: 6,
    letterSpacing: 0.4
  },
  propertyLoc: { 
    fontSize: 16, 
    color: '#d5deff', 
    marginBottom: 8,
    fontWeight: '500'
  },
  propertyAmount: { 
    fontSize: 22, 
    fontWeight: '700', 
    color: '#fff', 
    letterSpacing: 0.5
  },
  
  // Yellow CTA Button - Side by side with text
  yellowCTA: { 
    width: 56, 
    height: 56, 
    borderRadius: 28, 
    backgroundColor: '#f4e869', 
    alignItems: 'center', 
    justifyContent: 'center', 
    shadowColor: '#000', 
    shadowOpacity: 0.3, 
    shadowRadius: 12, 
    shadowOffset: { width: 0, height: 5 }, 
    elevation: 10,
    borderWidth: 2.5,
    borderColor: 'rgba(0,0,0,0.15)'
  },
  arrowText: { 
    fontSize: 28, 
    fontWeight: '800',
    color: '#000'
  },
  
  // Bottom Metrics Bar - Adjusted for portrait
  metricsBar: { 
    backgroundColor: 'rgba(35, 35, 35, 0.8)', 
    borderRadius: 36, 
    paddingVertical: 18, 
    paddingHorizontal: 10, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-around'
  },
  metric: { 
    flex: 1, 
    alignItems: 'center',
    justifyContent: 'center'
  },
  metricVal: { 
    fontSize: 17, 
    fontWeight: '800', 
    color: '#fff', 
    marginBottom: 5,
    letterSpacing: 0.4
  },
  metricLbl: { 
    fontSize: 12, 
    color: '#d5d5d5', 
    textAlign: 'center',
    fontWeight: '500'
  },
  verticalDivider: { 
    width: 1.5, 
    height: 40, 
    backgroundColor: 'rgba(255,255,255,0.25)' 
  },

  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  carouselNav: { color: '#98a2b3' },
  
  // Testimonial Card - Exact Match to Screenshot
  testimonialCard: { 
    backgroundColor: '#f7f9fd', 
    borderRadius: 16, 
    padding: 20, 
    marginTop: 10,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  },
  ratingRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 14 
  },
  starIcon: { 
    width: 24, 
    height: 24, 
    backgroundColor: '#2563eb', 
    borderRadius: 4, 
    marginRight: 6,
    alignItems: 'center',
    justifyContent: 'center'
  },
  starText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700'
  },
  ratingText: { 
    color: '#64748b', 
    fontSize: 13, 
    marginLeft: 6,
    fontWeight: '500'
  },
  testimonialText: { 
    color: '#1e293b', 
    lineHeight: 22,
    fontSize: 15,
    marginBottom: 16
  },
  testimonialFooter: { 
    marginTop: 4, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  author: { 
    fontWeight: '700', 
    color: '#0f172a',
    fontSize: 15,
    marginBottom: 4
  },
  authorMeta: { 
    color: '#94a3b8', 
    fontSize: 13 
  },
  usFlag: { 
    width: 36, 
    height: 24, 
    alignItems: 'center',
    justifyContent: 'center'
  },
  flagEmoji: {
    fontSize: 24
  },

  featureRow: { backgroundColor: '#eef3ff', borderRadius: 12, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  featureTitle: { fontWeight: '700', color: '#0b1220' },
  featureSubtitle: { color: '#64748b', marginTop: 2 },
  illustration: { width: 56, height: 56, backgroundColor: '#dbe4ff', borderRadius: 12 },

  // Expand/collapse styles
  expandedContent: { paddingHorizontal: 12, paddingBottom: 12 },
  expandedText: { color: '#64748b', fontSize: 13, lineHeight: 18 },
  expandButton: { paddingVertical: 12, alignItems: 'center', borderTopWidth: 1, borderTopColor: '#eef0f4' },
  expandButtonText: { color: '#2e60ff', fontWeight: '600' },
  
  // Section headers with expand/collapse
  sectionHeader: { marginTop: 22, marginBottom: 8 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  expandToggle: { fontSize: 20, color: '#2e60ff', fontWeight: '600' },
  
  // Carousel controls
  carouselControls: { flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
  carouselButton: { paddingHorizontal: 6, paddingVertical: 2 },
  carouselArrow: { fontSize: 22, color: '#98a2b3', fontWeight: '600' },
  
  // Feature details
  featureDetails: { color: '#64748b', fontSize: 12, marginTop: 4, lineHeight: 16 },
  
  // Footer links
  footerLinks: { marginTop: 18, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  footerText: { color: '#475569', fontSize: 12 },
  footerLink: { color: '#2e60ff', fontSize: 12, textDecorationLine: 'underline' },
  
  // Interactive badges
  badgesRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  badge: { backgroundColor: '#eef2f7', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 20 },
  badgeText: { color: '#475569', fontSize: 12 }
})
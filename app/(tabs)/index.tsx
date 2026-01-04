// app/index.tsx - WITH CUISINE SELECTOR! 🌍✨
// ✅ Sequential loaders
// ✅ Auto-height loaders
// ✅ Cuisine selection before recipe generation
// ✅ All previous features

import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Easing,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import AnimatedIngredientLoader from '../../components/AnimatedIngredientLoader';
import UltimateCookingLoader from '../../components/UltimateCookingLoader';
import { useAuth } from '../../contexts/AuthContext';
import { secureFetch } from '../../utils/secureFetch';

const { width, height } = Dimensions.get('window');
const BACKEND_URL = 'https://snaprasoi-server-production.up.railway.app';

// 💡 COOKING TIPS & QUOTES - Rotating during analysis
const COOKING_TIPS = [
  { icon: '🔪', text: 'Sharp knives are safer than dull ones!' },
  { icon: '💡', text: 'Add a pinch of salt to coffee to reduce bitterness' },
  { icon: '🧅', text: 'Chill onions before cutting to prevent tears' },
  { icon: '🥑', text: 'Store avocados with onions to keep them fresh' },
  { icon: '🍅', text: 'Tomatoes taste better at room temperature' },
  { icon: '✨', text: 'Cooking is love made visible - Unknown' },
  { icon: '🌿', text: 'Add herbs at the end for maximum flavor' },
  { icon: '🧄', text: 'Crush garlic and let it sit for better health benefits' },
  { icon: '🥕', text: 'Cook carrots whole, then slice for better taste' },
  { icon: '🍋', text: 'Roll lemons before juicing for more juice' },
  { icon: '🧂', text: 'Salt enhances sweetness in desserts' },
  { icon: '🥚', text: 'Fresh eggs sink, old eggs float in water' },
  { icon: '🌶️', text: 'Remove seeds from chilies to reduce heat' },
  { icon: '🥬', text: 'Wash greens in cold water for crisp leaves' },
  { icon: '👨‍🍳', text: 'Taste as you cook - every great chef does!' },
];

// 🌍 CUISINE OPTIONS
const CUISINE_CATEGORIES = [
  {
    id: 'indian',
    name: '🇮🇳 Indian Cuisine',
    icon: '🍛',
    subOptions: [
      { id: 'north-indian', name: 'North Indian', icon: '🥘' },
      { id: 'south-indian', name: 'South Indian', icon: '🍚' },
      { id: 'bengali', name: 'Bengali', icon: '🐟' },
      { id: 'gujarati', name: 'Gujarati', icon: '🥗' },
      { id: 'punjabi', name: 'Punjabi', icon: '🫓' },
    ]
  },
  {
    id: 'asian',
    name: '🌏 Asian Cuisine',
    icon: '🥢',
    subOptions: [
      { id: 'chinese', name: 'Chinese', icon: '🥡' },
      { id: 'thai', name: 'Thai', icon: '🍜' },
      { id: 'japanese', name: 'Japanese', icon: '🍱' },
      { id: 'korean', name: 'Korean', icon: '🍲' },
      { id: 'vietnamese', name: 'Vietnamese', icon: '🥙' },
    ]
  },
  {
    id: 'western',
    name: '🌍 Western Cuisine',
    icon: '🍝',
    subOptions: [
      { id: 'italian', name: 'Italian', icon: '🍕' },
      { id: 'mexican', name: 'Mexican', icon: '🌮' },
      { id: 'american', name: 'American', icon: '🍔' },
      { id: 'mediterranean', name: 'Mediterranean', icon: '🫒' },
      { id: 'continental', name: 'Continental', icon: '🥩' },
    ]
  },
  {
    id: 'health',
    name: '💪 Health & Lifestyle',
    icon: '🥗',
    subOptions: [
      { id: 'low-calorie', name: 'Low-Calorie', icon: '🍃' },
      { id: 'high-protein', name: 'High-Protein', icon: '💪' },
      { id: 'diabetic-friendly', name: 'Diabetic-Friendly', icon: '🩺' },
      { id: 'weight-loss', name: 'Weight-Loss Recipes', icon: '⚖️' },
    ]
  }
];

export default function HomeScreen() {
  const { user, logout } = useAuth(); 
  const [screen, setScreen] = useState('home');
  const [capturedImage, setCapturedImage] = useState(null);
  const [detectedIngredients, setDetectedIngredients] = useState([]);
  const [categories, setCategories] = useState(null);
  const [geminiRecipes, setGeminiRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(false);
  const [pollingStatus, setPollingStatus] = useState('');
  
  // 🌍 NEW: Cuisine selection states
  const [selectedMainCuisine, setSelectedMainCuisine] = useState(null);
  const [selectedSubCuisine, setSelectedSubCuisine] = useState(null);
  const [showCuisineSelector, setShowCuisineSelector] = useState(true); // Control regeneration
  
  const fadeAnim = useState(new Animated.Value(0))[0];
  const bounceAnim = useState(new Animated.Value(0))[0];
  const cuisineSelectorScrollRef = useRef(null);  // 📜 NEW: Ref for auto-scroll
  
  // 💡 NEW: Rotating tips state with SLIDE animation
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const tipSlideAnim = useState(new Animated.Value(0))[0];  // 0 = center, 1 = right, -1 = left
  const tipOpacityAnim = useState(new Animated.Value(1))[0];
  
  const timingRef = useRef({
    jobStartTime: 0,
    firstRecipeTime: 0,
    firstImageTime: 0,
    imageTimings: {},
    pollCount: 0
  });

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logout();
          }
        },
      ]
    );
  };

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 10,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // 💡 NEW: SMOOTH SCROLLING tips like MOVIE CREDITS - Continuous upward slide!
  useEffect(() => {
    if (isProcessing && detectedIngredients.length === 0) {
      // 🎲 Pick RANDOM tip on start
      const randomIndex = Math.floor(Math.random() * COOKING_TIPS.length);
      setCurrentTipIndex(randomIndex);
      
      // 🌟 FIRST TIP: Start at CENTER, already visible
      tipSlideAnim.setValue(0);  // 0 = CENTER
      tipOpacityAnim.setValue(1);  // Fully visible
      
      // 🎬 After 2 seconds, SCROLL UPWARD like credits (smooth continuous motion)
      setTimeout(() => {
        Animated.timing(tipSlideAnim, {
          toValue: -1.5,  // Scroll UP and OUT of view
          duration: 3000,  // 3 seconds smooth scroll
          easing: Easing.linear,  // CONSTANT SPEED (like credits!)
          useNativeDriver: true,
        }).start();
      }, 2000);  // Show first tip for 2 seconds, then scroll

      // 🔄 Set up interval for SUBSEQUENT tips (scrolling from BOTTOM)
      const interval = setInterval(() => {
        // 🎲 Pick RANDOM tip (different from current)
        let randomIndex;
        do {
          randomIndex = Math.floor(Math.random() * COOKING_TIPS.length);
        } while (randomIndex === currentTipIndex && COOKING_TIPS.length > 1);
        
        setCurrentTipIndex(randomIndex);
        
        // Start BELOW screen
        tipSlideAnim.setValue(1.5);  // Start well below
        tipOpacityAnim.setValue(1);  // Visible
        
        // 🎬 SCROLL UPWARD continuously (like credits!)
        setTimeout(() => {
          Animated.timing(tipSlideAnim, {
            toValue: -1.5,  // Scroll all the way to TOP
            duration: 6000,  // 6 seconds smooth scroll across screen
            easing: Easing.linear,  // CONSTANT SPEED
            useNativeDriver: true,
          }).start();
        }, 100);
      }, 6500);  // New tip every 6.5 seconds

      return () => clearInterval(interval);
    } else {
      // Reset when not processing
      tipSlideAnim.setValue(0);
      tipOpacityAnim.setValue(1);
      setCurrentTipIndex(0);
    }
  }, [isProcessing, detectedIngredients]);

  // 🌍 NEW: Generate recipes when cuisine is selected
  const handleGenerateRecipes = () => {
    if (!selectedSubCuisine) {
      Alert.alert('Select Cuisine', 'Please select a cuisine type first');
      return;
    }
    
    console.log('🚀 Generating recipes with cuisine:', selectedSubCuisine.name);
    setShowCuisineSelector(false);  // Hide cuisine selector
    getRecipesWithPolling();
  };

  // 🔄 NEW: Regenerate with different cuisine
  const handleTryDifferentCuisine = () => {
    console.log('🔄 Trying different cuisine...');
    setGeminiRecipes([]);  // Clear current recipes
    setSelectedMainCuisine(null);  // Reset selections
    setSelectedSubCuisine(null);
    setShowCuisineSelector(true);  // Show cuisine selector again
    setIsLoadingRecipes(false);
    setPollingStatus('');
  };

  const getRecipesWithPolling = async () => {
    if (detectedIngredients.length === 0) return;

    timingRef.current = {
      jobStartTime: Date.now(),
      firstRecipeTime: 0,
      firstImageTime: 0,
      imageTimings: {},
      pollCount: 0
    };

    console.log('\n' + '='.repeat(70));
    console.log('⏱️  [CLIENT] TIMELINE START');
    console.log('='.repeat(70));
    
    setIsLoadingRecipes(true);
    setPollingStatus('Processing...');
    setGeminiRecipes([]);
    
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();

    try {
      const submitResponse = await secureFetch(`${BACKEND_URL}/api/recommend-recipes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ingredients: detectedIngredients,
          cuisine: selectedSubCuisine?.name || 'Indian'  // 🌍 NEW: Send cuisine
        }),
      });
      
      if (!submitResponse.ok) throw new Error(`HTTP ${submitResponse.status}`);
      
      const submitData = await submitResponse.json();
      const job_id = submitData.job_id;
      
      console.log(`⏱️  Job created: ${job_id}`);
      
      let pollCount = 0;
      const maxPolls = 60;
      let lastRecipeCount = 0;
      let lastImageCount = 0;

      while (pollCount < maxPolls) {
        await new Promise(resolve => setTimeout(resolve, 500));
        pollCount++;
        timingRef.current.pollCount = pollCount;

        try {
          const statusResponse = await secureFetch(`${BACKEND_URL}/api/status/${job_id}`);
          if (!statusResponse.ok) throw new Error(`HTTP ${statusResponse.status}`);

          const status = await statusResponse.json();
          const recipes = status.result?.recipes || [];
          const currentImageCount = recipes.filter(r => r.image_url).length;
          
          console.log(`⏱️  Poll ${pollCount}: ${recipes.length} recipes, ${currentImageCount} images`);

          if (recipes.length > lastRecipeCount) {
            if (lastRecipeCount === 0 && recipes.length > 0) {
              timingRef.current.firstRecipeTime = Date.now();
              console.log(`🎉 First recipe appeared!`);
              setIsLoadingRecipes(false);
            }
            
            setGeminiRecipes([...recipes]);
            lastRecipeCount = recipes.length;
          }

          if (currentImageCount > lastImageCount) {
            for (let i = 0; i < recipes.length; i++) {
              const recipe = recipes[i];
              if (recipe.image_url && !timingRef.current.imageTimings[i]) {
                timingRef.current.imageTimings[i] = Date.now();
                if (lastImageCount === 0) {
                  timingRef.current.firstImageTime = Date.now();
                  console.log(`🖼️  First image appeared!`);
                }
              }
            }
            
            setGeminiRecipes([...recipes]);
            lastImageCount = currentImageCount;
          }

          if (recipes.length === 0) {
            setPollingStatus('Generating recipes...');
          } else if (currentImageCount < recipes.length) {
            setPollingStatus(`Creating images... ${currentImageCount}/${recipes.length}`);
          } else {
            setPollingStatus('');
          }

          if (status.status === 'completed') {
            console.log('✅ Job complete!');
            setGeminiRecipes(recipes);
            setIsLoadingRecipes(false);
            setPollingStatus('');
            break;
          }

        } catch (error) {
          console.error('❌ Poll error:', error);
          setIsLoadingRecipes(false);
          setPollingStatus('');
          Alert.alert('Error', 'Failed to get recipe status');
          break;
        }
      }

      if (pollCount >= maxPolls) {
        console.log('⏱️  Timeout reached');
        setIsLoadingRecipes(false);
        setPollingStatus('');
        Alert.alert('Timeout', 'Taking longer than expected');
      }
      
    } catch (error) {
      console.error('❌ Submit error:', error);
      Alert.alert('Error', 'Failed to submit request');
      setIsLoadingRecipes(false);
      setPollingStatus('');
    }
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Needed', 'Camera permission required');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      processImage(result.assets[0].uri);
    }
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      processImage(result.assets[0].uri);
    }
  };

  const processImage = async (imageUri) => {
    console.log('\n🖼️  Processing image:', imageUri);
    setCapturedImage(imageUri);
    setIsProcessing(true);
    setScreen('results');
    setGeminiRecipes([]);
    setDetectedIngredients([]);
    setCategories(null);
    setSelectedMainCuisine(null);  // 🌍 Reset cuisine selection
    setSelectedSubCuisine(null);
    setShowCuisineSelector(true);  // 🌍 Show cuisine selector when ingredients detected

    try {
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'photo.jpg',
      } as any);

      console.log('📤 Detecting ingredients...');
      const response = await secureFetch(`${BACKEND_URL}/api/detect-ingredients`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success && data.ingredients) {
        console.log('✅ Detected:', data.ingredients);
        setDetectedIngredients(data.ingredients);
        setCategories(data.categories || null);
      } else {
        Alert.alert('Error', data.error || 'Detection failed');
      }
    } catch (error) {
      console.error('❌ Detection error:', error);
      Alert.alert('Error', 'Failed to detect ingredients');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetApp = () => {
    console.log('🔄 Resetting app...');
    setScreen('home');
    setCapturedImage(null);
    setDetectedIngredients([]);
    setCategories(null);
    setGeminiRecipes([]);
    setSelectedRecipe(null);
    setPollingStatus('');
    setSelectedMainCuisine(null);  // 🌍 Reset cuisine
    setSelectedSubCuisine(null);
    setShowCuisineSelector(true);  // 🌍 Reset selector visibility
    timingRef.current = {
      jobStartTime: 0,
      firstRecipeTime: 0,
      firstImageTime: 0,
      imageTimings: {},
      pollCount: 0
    };
  };

  // Reusable ingredients component
  const IngredientsCard = () => (
    <View style={styles.ingredientsSection}>
      <View style={styles.ingredientsCard}>
        <View style={styles.ingredientsHeader}>
          <Text style={styles.ingredientsTitle}>Detected Ingredients</Text>
          <View style={styles.ingredientsBadge}>
            <Text style={styles.ingredientsCount}>{detectedIngredients.length}</Text>
          </View>
        </View>
        
        {categories ? (
          <View style={styles.flowContainer}>
            {categories.vegetables && categories.vegetables.length > 0 && (
              <View style={styles.fullWidthCategory}>
                <Text style={styles.categoryLabelOrange}>🥒 Vegetables</Text>
                <View style={styles.itemsFlow}>
                  {categories.vegetables.map((item, idx) => (
                    <View key={idx} style={styles.itemChip}>
                      <Text style={styles.itemText}>{item}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.bottomCategoriesRow}>
              {categories.leafy_vegetables && categories.leafy_vegetables.length > 0 && (
                <View style={styles.inlineCategory}>
                  <Text style={styles.categoryLabelOrange}>🥬 Leafy</Text>
                  <View style={styles.itemsInline}>
                    {categories.leafy_vegetables.map((item, idx) => (
                      <View key={idx} style={styles.itemChip}>
                        <Text style={styles.itemText}>{item}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {categories.root_vegetables && categories.root_vegetables.length > 0 && (
                <View style={styles.inlineCategory}>
                  <Text style={styles.categoryLabelOrange}>🥕 Roots</Text>
                  <View style={styles.itemsInline}>
                    {categories.root_vegetables.map((item, idx) => (
                      <View key={idx} style={styles.itemChip}>
                        <Text style={styles.itemText}>{item}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {categories.fruits && categories.fruits.length > 0 && (
                <View style={styles.inlineCategory}>
                  <Text style={styles.categoryLabelOrange}>🍎 Fruits</Text>
                  <View style={styles.itemsInline}>
                    {categories.fruits.map((item, idx) => (
                      <View key={idx} style={styles.itemChip}>
                        <Text style={styles.itemText}>{item}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.itemsFlow}>
            {detectedIngredients.map((ing, idx) => (
              <View key={idx} style={styles.itemChip}>
                <Text style={styles.itemText}>{ing}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  // 🌍 NEW: Cuisine Selector Component
  const CuisineSelector = () => (
    <View style={styles.cuisineSection}>
      <View style={styles.cuisineCard}>
        <Text style={styles.cuisineTitle}>🌍 Select Your Cuisine</Text>
        
        {/* Main Categories */}
        <View style={styles.mainCategoriesRow}>
          {CUISINE_CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.mainCategoryButton,
                selectedMainCuisine?.id === category.id && styles.mainCategoryButtonActive
              ]}
              onPress={() => {
                setSelectedMainCuisine(category);
                setSelectedSubCuisine(null);  // Reset sub-selection
                
                // 📜 NEW: Auto-scroll to show sub-options
                setTimeout(() => {
                  if (cuisineSelectorScrollRef.current) {
                    cuisineSelectorScrollRef.current.scrollToEnd({ animated: true });
                  }
                }, 100);
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.mainCategoryIcon}>{category.icon}</Text>
              <Text style={[
                styles.mainCategoryText,
                selectedMainCuisine?.id === category.id && styles.mainCategoryTextActive
              ]}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sub Options */}
        {selectedMainCuisine && (
          <View style={styles.subOptionsContainer}>
            <Text style={styles.subOptionsLabel}>Choose specific type:</Text>
            <View style={styles.subOptionsFlow}>
              {selectedMainCuisine.subOptions.map((subOption) => (
                <TouchableOpacity
                  key={subOption.id}
                  style={[
                    styles.subOptionButton,
                    selectedSubCuisine?.id === subOption.id && styles.subOptionButtonActive
                  ]}
                  onPress={() => setSelectedSubCuisine(subOption)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.subOptionIcon}>{subOption.icon}</Text>
                  <Text style={[
                    styles.subOptionText,
                    selectedSubCuisine?.id === subOption.id && styles.subOptionTextActive
                  ]}>
                    {subOption.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Generate Button */}
        {selectedSubCuisine && (
          <TouchableOpacity
            style={styles.generateButton}
            onPress={handleGenerateRecipes}
            activeOpacity={0.8}
          >
            <Text style={styles.generateButtonText}>
              ⚡ Generate {selectedSubCuisine.name} Recipes
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  // HOME SCREEN
  if (screen === 'home') {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.homeContainer}>
            <View style={styles.logoContainer}>
              <View style={styles.logoCircle}>
                <Text style={styles.logoEmoji}>👨‍🍳</Text>
              </View>
              <Text style={styles.appTitle}>SnapRasoi</Text>
              <Text style={styles.appSubtitle}>Snap • Cook • Enjoy!</Text>
              
              <View style={styles.statusContainer}>
                <View style={[styles.statusDot, { backgroundColor: '#10B981' }]} />
                <Text style={styles.statusText}>⚡ Real-Time Updates</Text>
              </View>
            </View>

            <TouchableOpacity 
              onPress={handleLogout}
              style={styles.circularLogoutButton}
              activeOpacity={0.7}
            >
              <Text style={styles.logoutIcon}>⏻</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.primaryButton} onPress={handleTakePhoto}>
              <Text style={styles.primaryButtonText}>📸 Take Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={handlePickImage}>
              <Text style={styles.secondaryButtonText}>🖼️ Choose from Gallery</Text>
            </TouchableOpacity>

            <View style={styles.featureBox}>
              <Text style={styles.featureTitle}>⚡ New! Cuisine Selection</Text>
              <Text style={styles.featureText}>• Indian, Asian, Western & Health options</Text>
              <Text style={styles.featureText}>• 19 cuisine types available</Text>
              <Text style={styles.featureText}>• Personalized recipe suggestions!</Text>
            </View>

            <View style={{ height: 100 }} />
          </View>
        </ScrollView>
      </View>
    );
  }

  // RESULTS SCREEN
  if (screen === 'results' && !selectedRecipe) {
    return (
      <View style={styles.resultsContainer}>
        <StatusBar barStyle="dark-content" />
        
        <View style={styles.fixedHeader}>
          <Text style={styles.headerTitle}>SnapRasoi</Text>
          <TouchableOpacity onPress={resetApp}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.imageSection}>
          <View style={styles.imageFrame}>
            {capturedImage && (
              <Image 
                source={{ uri: capturedImage }} 
                style={styles.capturedImage}
                resizeMode="contain"  
              />
            )}
          </View>
          
          {geminiRecipes.length > 0 && (
            <Animated.View 
              style={[
                styles.scrollIndicator,
                { transform: [{ translateY: bounceAnim }] }
              ]}
            >
              <Text style={styles.scrollArrow}>↓</Text>
              <Text style={styles.scrollText}>Scroll down</Text>
            </Animated.View>
          )}
        </View>

        {/* ✅ STEP 1: Analyzing */}
        {isProcessing && detectedIngredients.length === 0 && (
          <View style={styles.fullHeightContent}>
            <View style={styles.processingCard}>
              <UltimateCookingLoader 
                title="🔍 Analyzing Ingredients..."
                status="Detecting what's in your fridge..."
              />
              
              {/* 💡 NEW: CONTINUOUS FLOATING Tips (Bottom → Top, like bubbles!) */}
              <View style={styles.cookingTipContainer}>
                <Animated.View 
                  style={[
                    styles.cookingTipAnimatedWrapper,
                    {
                      opacity: tipOpacityAnim,
                      transform: [{
                        translateY: tipSlideAnim.interpolate({
                          inputRange: [-1, 0, 1],
                          outputRange: [-300, 0, 300],  // Large range for smooth floating motion
                        })
                      }]
                    }
                  ]}
                >
                  <View style={styles.cookingTipCard}>
                    <Text style={styles.cookingTipIcon}>{COOKING_TIPS[currentTipIndex].icon}</Text>
                    <Text style={styles.cookingTipText}>{COOKING_TIPS[currentTipIndex].text}</Text>
                  </View>
                </Animated.View>
              </View>
            </View>
          </View>
        )}

        {/* ✅ STEP 2: Ingredients + Cuisine Selector (NO recipes yet, selector visible) */}
        {detectedIngredients.length > 0 && showCuisineSelector && !isLoadingRecipes && geminiRecipes.length === 0 && (
          <ScrollView 
            ref={cuisineSelectorScrollRef}  // 📜 NEW: Ref for auto-scroll
            style={styles.scrollableContent}
            contentContainerStyle={styles.scrollableContentInner}
            showsVerticalScrollIndicator={true}
          >
            <IngredientsCard />
            <CuisineSelector />
            <View style={{ height: 100 }} />
          </ScrollView>
        )}

        {/* ✅ STEP 3: Ingredients + Generating Loader (SHOW INGREDIENTS!) */}
        {detectedIngredients.length > 0 && isLoadingRecipes && geminiRecipes.length === 0 && (
          <ScrollView 
            style={styles.scrollableContent}
            contentContainerStyle={styles.scrollableContentInner}
            showsVerticalScrollIndicator={true}
          >
            <IngredientsCard />
            
            {/* Show selected cuisine banner while generating */}
            {selectedSubCuisine && (
              <View style={styles.generatingCuisineBanner}>
                <Text style={styles.generatingCuisineIcon}>{selectedSubCuisine.icon}</Text>
                <Text style={styles.generatingCuisineText}>
                  Generating {selectedSubCuisine.name} Recipes...
                </Text>
              </View>
            )}

            <View style={styles.loaderSectionInline}>
              <View style={styles.loaderBoxInline}>
                <UltimateCookingLoader 
                  title="⚡ Creating Recipes..."
                  status={pollingStatus}
                />
              </View>
            </View>

            <View style={{ height: 100 }} />
          </ScrollView>
        )}

        {/* ✅ STEP 4: Ingredients + Recipes + Regenerate Button */}
        {geminiRecipes.length > 0 && (
          <ScrollView 
            style={styles.scrollableContent}
            contentContainerStyle={styles.scrollableContentInner}
            showsVerticalScrollIndicator={true}
          >
            <IngredientsCard />

            {/* Show selected cuisine + Regenerate button */}
            <View style={styles.cuisineWithRegenerateRow}>
              {selectedSubCuisine && (
                <View style={styles.selectedCuisineBanner}>
                  <Text style={styles.selectedCuisineIcon}>{selectedSubCuisine.icon}</Text>
                  <Text style={styles.selectedCuisineText}>
                    {selectedSubCuisine.name} Recipes
                  </Text>
                </View>
              )}

              {/* 🔄 NEW: Regenerate Button */}
              <TouchableOpacity 
                style={styles.regenerateButton}
                onPress={handleTryDifferentCuisine}
                activeOpacity={0.7}
              >
                <Text style={styles.regenerateButtonText}>🔄 Try Different</Text>
              </TouchableOpacity>
            </View>

            <Animated.View style={[styles.recipesSection, { opacity: fadeAnim }]}>
              <View style={styles.recipesHeader}>
                <Text style={styles.sectionTitle}>
                  👨‍🍳 Master Chef's Recipes ({geminiRecipes.length})
                </Text>
                {pollingStatus && (
                  <Text style={styles.loadingBadge}>{pollingStatus}</Text>
                )}
              </View>
              
              {geminiRecipes.map((recipe, index) => (
                <TouchableOpacity
                  key={`recipe-${index}-${recipe.name}`}
                  style={styles.recipeCard}
                  onPress={() => {
                    console.log('📋 CLICKED RECIPE:', recipe.name);
                    setSelectedRecipe({ ...recipe, isGemini: true });
                  }}
                  activeOpacity={0.7}
                >
                  {recipe.image_url ? (
                    <Image 
                      source={{ uri: recipe.image_url }} 
                      style={styles.recipeImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.recipeImagePlaceholder}>
                      <AnimatedIngredientLoader />
                    </View>
                  )}

                  <View style={styles.recipeContent}>
                    <View style={styles.recipeHeader}>
                      <View style={styles.recipeHeaderText}>
                        <Text style={styles.recipeName}>{recipe.name}</Text>
                        <Text style={styles.recipeCuisine}>{recipe.cuisine}</Text>
                      </View>
                    </View>

                    {recipe.image_url && (
                      <View style={styles.aiImageBadge}>
                        <Text style={styles.aiImageBadgeText}>🎨 Chef's Kitchen</Text>
                      </View>
                    )}

                    <View style={styles.recipeMeta}>
                      <View style={styles.metaItem}>
                        <Text style={styles.metaText}>⏱️ {recipe.cooking_time}</Text>
                      </View>
                      <View style={styles.metaItem}>
                        <Text style={styles.metaText}>👥 {recipe.servings} servings</Text>
                      </View>
                      <View style={[styles.difficultyBadge, {
                        backgroundColor: 
                          recipe.difficulty === 'Easy' ? '#4CAF50' :
                          recipe.difficulty === 'Medium' ? '#FF9800' : '#F44336'
                      }]}>
                        <Text style={styles.difficultyText}>{recipe.difficulty}</Text>
                      </View>
                    </View>

                    <View style={styles.recipeFooter}>
                      <Text style={styles.ingredientsCountText}>
                        Uses {recipe.ingredients_used?.length || 0} ingredients
                      </Text>
                      <Text style={styles.tapHint}>Tap to view →</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </Animated.View>

            <View style={{ height: 100 }} />
          </ScrollView>
        )}
      </View>
    );
  }

  // RECIPE DETAIL (unchanged from before - keeping it same)
  if (selectedRecipe) {
    const isGemini = selectedRecipe.isGemini;
    
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        
        <View style={styles.fixedHeader}>
          <TouchableOpacity onPress={() => setSelectedRecipe(null)}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={resetApp}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.detailScroll}>
          {isGemini && selectedRecipe.image_url && (
            <Image 
              source={{ uri: selectedRecipe.image_url }} 
              style={styles.detailHeaderImage}
              resizeMode="cover"
            />
          )}

          <View style={styles.recipeDetailHeader}>
            <Text style={styles.detailEmoji}>👨‍🍳</Text>
            <Text style={styles.detailName}>{selectedRecipe.name}</Text>
            {isGemini && (
              <View style={styles.aiBadge}>
                <Text style={styles.aiBadgeText}>From Chef's Kitchen</Text>
              </View>
            )}
            <View style={styles.detailMeta}>
              <Text style={styles.detailMetaText}>
                ⏱️ {isGemini ? selectedRecipe.cooking_time : selectedRecipe.time}
              </Text>
              <Text style={styles.detailMetaText}>👥 {selectedRecipe.servings}</Text>
            </View>
            {isGemini && selectedRecipe.cuisine && (
              <Text style={styles.cuisineText}>🍽️ {selectedRecipe.cuisine}</Text>
            )}
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Ingredients</Text>
            {(isGemini ? (selectedRecipe.ingredients_used || []) : (selectedRecipe.ingredients || [])).map((ing, idx) => {
              const has = detectedIngredients.some(d => d.toLowerCase() === ing.toLowerCase());
              return (
                <View key={idx} style={styles.ingredientRow}>
                  <View style={[styles.dot, has ? styles.dotGreen : styles.dotGray]} />
                  <Text style={[styles.ingredientRowText, !has && styles.ingredientRowGray]}>
                    {ing}
                  </Text>
                  {!has && <Text style={styles.missingLabel}>(required)</Text>}
                </View>
              );
            })}
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Instructions</Text>
            {(isGemini ? (selectedRecipe.instructions || []) : (selectedRecipe.steps || [])).map((step, idx) => (
              <View key={idx} style={styles.stepRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{idx + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>

          {isGemini && selectedRecipe.tips && (
            <View style={styles.tipsSection}>
              <Text style={styles.tipsLabel}>💡 Pro Tip:</Text>
              <Text style={styles.tipsText}>{selectedRecipe.tips}</Text>
            </View>
          )}

          <TouchableOpacity 
            style={styles.backToRecipesButton}
            onPress={() => setSelectedRecipe(null)}
            activeOpacity={0.7}
          >
            <Text style={styles.backToRecipesButtonText}>← Back to Recipes</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  return null;
}

// STYLES (continued in next part due to length...)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF7ED' },
  scrollContent: { flexGrow: 1, paddingBottom: 30 },
  homeContainer: { padding: 24, paddingBottom: 120 },
  logoContainer: { alignItems: 'center', marginTop: 40, marginBottom: 48 },
  logoCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5, marginBottom: 16 },
  logoEmoji: { fontSize: 48 },
  appTitle: { fontSize: 40, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 },
  appSubtitle: { fontSize: 16, color: '#6B7280', marginBottom: 12 },
  statusContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  statusText: { fontSize: 13, color: '#4B5563', fontWeight: '500' },
  
  circularLogoutButton: {
    position: 'absolute',
    bottom: 40,
    left: '50%',
    marginLeft: -30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F97316',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  logoutIcon: { fontSize: 28, color: '#fff', fontWeight: 'bold' },
  
  featureBox: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginTop: 24, borderLeftWidth: 4, borderLeftColor: '#F97316' },
  featureTitle: { fontSize: 16, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 },
  featureText: { fontSize: 14, color: '#6B7280', marginBottom: 4 },
  primaryButton: { backgroundColor: '#F97316', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginBottom: 12 },
  primaryButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  secondaryButton: { backgroundColor: '#fff', borderRadius: 16, paddingVertical: 16, alignItems: 'center', borderWidth: 2, borderColor: '#F97316' },
  secondaryButtonText: { color: '#F97316', fontSize: 18, fontWeight: '600' },
  
  resultsContainer: { flex: 1, backgroundColor: '#FFF7ED' },
  fixedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  backButton: { fontSize: 16, color: '#6B7280', fontWeight: '600' },
  closeButton: { fontSize: 28, color: '#6B7280', fontWeight: '300' },
  
  imageSection: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4, backgroundColor: '#FFF7ED' },
  imageFrame: { backgroundColor: '#FFF7ED', borderRadius: 16, borderLeftWidth: 4, borderLeftColor: '#F97316', borderWidth: 1, borderColor: '#FED7AA', padding: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  capturedImage: { width: '100%', height: 180, borderRadius: 12, backgroundColor: '#F3F4F6' },
  scrollIndicator: { alignItems: 'center', marginTop: 8, marginBottom: 4 },
  scrollArrow: { fontSize: 24, color: '#F97316', fontWeight: 'bold' },
  scrollText: { fontSize: 13, color: '#6B7280', fontWeight: '600', marginTop: 4 },
  
  fullHeightContent: { flex: 1, paddingHorizontal: 20, paddingVertical: 8 },
  processingCard: { flex: 1, backgroundColor: '#FFF7ED', borderRadius: 16, borderLeftWidth: 4, borderLeftColor: '#F97316', borderWidth: 1, borderColor: '#FED7AA', padding: 16, paddingTop: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  
  // 💡 NEW: Cooking Tips Styles (CONTINUOUS FLOATING animation)
  cookingTipContainer: { 
    marginTop: 24, 
    alignItems: 'center',
    overflow: 'hidden',  // Hide cards floating in/out
    width: '100%',
    minHeight: 150,  // Larger space for floating motion
  },
  cookingTipAnimatedWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  cookingTipCard: { 
    backgroundColor: '#FFF', 
    borderRadius: 12, 
    padding: 16, 
    borderLeftWidth: 4, 
    borderLeftColor: '#10B981', 
    borderWidth: 1, 
    borderColor: '#D1FAE5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    maxWidth: '90%',
    minHeight: 80,
    justifyContent: 'center',
  },
  cookingTipIcon: { fontSize: 32, textAlign: 'center', marginBottom: 8 },
  cookingTipText: { fontSize: 15, color: '#1F2937', textAlign: 'center', lineHeight: 22, fontWeight: '500' },
  
  ingredientsSection: { marginBottom: 12 },
  ingredientsCard: { backgroundColor: '#FFF7ED', borderRadius: 16, borderLeftWidth: 4, borderLeftColor: '#F97316', borderWidth: 1, borderColor: '#FED7AA', padding: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  ingredientsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  ingredientsTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937' },
  ingredientsBadge: { backgroundColor: '#F97316', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, minWidth: 40, alignItems: 'center' },
  ingredientsCount: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  flowContainer: { gap: 14 },
  fullWidthCategory: { width: '100%' },
  categoryLabelOrange: { fontSize: 14, fontWeight: '600', color: '#F97316', marginBottom: 8 },
  itemsFlow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  itemChip: { backgroundColor: '#fff', borderWidth: 2, borderColor: '#F97316', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  itemText: { fontSize: 13, color: '#1F2937', fontWeight: '500' },
  bottomCategoriesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  inlineCategory: {},
  itemsInline: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  
  // 🌍 NEW: Cuisine Selector Styles
  cuisineSection: { marginVertical: 12 },
  cuisineCard: { backgroundColor: '#FFF7ED', borderRadius: 16, borderLeftWidth: 4, borderLeftColor: '#F97316', borderWidth: 1, borderColor: '#FED7AA', padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  cuisineTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 16, textAlign: 'center' },
  
  mainCategoriesRow: { gap: 12, marginBottom: 16 },
  mainCategoryButton: { backgroundColor: '#fff', borderWidth: 2, borderColor: '#FED7AA', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  mainCategoryButtonActive: { borderColor: '#F97316', borderWidth: 3, backgroundColor: '#FFF7ED' },
  mainCategoryIcon: { fontSize: 24 },
  mainCategoryText: { fontSize: 16, fontWeight: '600', color: '#6B7280', flex: 1 },
  mainCategoryTextActive: { color: '#F97316' },
  
  subOptionsContainer: { marginTop: 8 },
  subOptionsLabel: { fontSize: 14, fontWeight: '600', color: '#6B7280', marginBottom: 12 },
  subOptionsFlow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  subOptionButton: { backgroundColor: '#fff', borderWidth: 2, borderColor: '#FED7AA', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  subOptionButtonActive: { borderColor: '#F97316', backgroundColor: '#FEF3C7' },
  subOptionIcon: { fontSize: 16 },
  subOptionText: { fontSize: 14, fontWeight: '500', color: '#6B7280' },
  subOptionTextActive: { color: '#F97316', fontWeight: '600' },
  
  generateButton: { backgroundColor: '#F97316', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  generateButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  
  selectedCuisineBanner: { flex: 1, backgroundColor: '#FEF3C7', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8, borderLeftWidth: 4, borderLeftColor: '#F59E0B' },
  selectedCuisineIcon: { fontSize: 24 },
  selectedCuisineText: { fontSize: 16, fontWeight: '600', color: '#78350F' },
  
  // 🔄 NEW: Generating Cuisine Banner (shown during generation)
  generatingCuisineBanner: { backgroundColor: '#DBEAFE', borderRadius: 12, padding: 12, marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 8, borderLeftWidth: 4, borderLeftColor: '#3B82F6' },
  generatingCuisineIcon: { fontSize: 24 },
  generatingCuisineText: { fontSize: 16, fontWeight: '600', color: '#1E40AF' },
  
  // 🔄 NEW: Inline Loader (for showing with ingredients)
  loaderSectionInline: { marginTop: 12 },
  loaderBoxInline: { backgroundColor: '#FFF7ED', borderRadius: 16, borderLeftWidth: 4, borderLeftColor: '#F97316', borderWidth: 1, borderColor: '#FED7AA', padding: 16, paddingTop: 12 },
  
  // 🔄 NEW: Regenerate Button Row
  cuisineWithRegenerateRow: { flexDirection: 'row', gap: 8, marginBottom: 12, alignItems: 'center' },
  regenerateButton: { backgroundColor: '#F97316', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, borderWidth: 2, borderColor: '#F97316' },
  regenerateButtonText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  
  loaderSection: { flex: 1, marginTop: 12 },
  loaderBox: { flex: 1, backgroundColor: '#FFF7ED', borderRadius: 16, borderLeftWidth: 4, borderLeftColor: '#F97316', borderWidth: 1, borderColor: '#FED7AA', padding: 16, paddingTop: 12, alignItems: 'center' },
  
  scrollableContent: { flex: 1 },
  scrollableContentInner: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 },
  
  recipesSection: { marginTop: 8 },
  recipesHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  loadingBadge: { fontSize: 12, color: '#F97316', fontWeight: '600', backgroundColor: '#FFF7ED', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: '#F97316' },
  recipeCard: { backgroundColor: '#FFF7ED', borderRadius: 16, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: '#F97316', borderWidth: 1, borderColor: '#FED7AA', overflow: 'hidden' },
  recipeImage: { width: '100%', height: 200, backgroundColor: '#E5E7EB' },
  recipeImagePlaceholder: { width: '100%', height: 120, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  recipeContent: { padding: 18 },
  recipeHeader: { marginBottom: 12 },
  recipeHeaderText: { flex: 1 },
  recipeName: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 4 },
  recipeCuisine: { fontSize: 14, color: '#6B7280', fontStyle: 'italic' },
  aiImageBadge: { backgroundColor: '#10B981', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start', marginBottom: 12 },
  aiImageBadgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  recipeMeta: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center' },
  metaText: { fontSize: 14, color: '#4B5563', fontWeight: '500' },
  difficultyBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  difficultyText: { fontSize: 12, color: '#fff', fontWeight: '600' },
  recipeFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#FED7AA', paddingTop: 12, marginTop: 4 },
  ingredientsCountText: { fontSize: 13, color: '#4B5563', fontWeight: '500' },
  tapHint: { fontSize: 14, color: '#F97316', fontWeight: '600' },
  
  detailScroll: { paddingBottom: 40 },
  detailHeaderImage: { width: width, height: 220, backgroundColor: '#E5E7EB' },
  recipeDetailHeader: { backgroundColor: '#FFF7ED', padding: 24, margin: 20, borderRadius: 16, alignItems: 'center', borderLeftWidth: 4, borderLeftColor: '#F97316', borderWidth: 1, borderColor: '#FED7AA' },
  detailEmoji: { fontSize: 64, marginBottom: 12 },
  detailName: { fontSize: 24, fontWeight: 'bold', color: '#1F2937', textAlign: 'center', marginBottom: 12 },
  aiBadge: { backgroundColor: '#10B981', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginBottom: 12 },
  aiBadgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  detailMeta: { flexDirection: 'row', gap: 16 },
  detailMetaText: { fontSize: 14, color: '#6B7280' },
  cuisineText: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  detailSection: { backgroundColor: '#FFF7ED', padding: 20, marginHorizontal: 20, marginBottom: 16, borderRadius: 16, borderLeftWidth: 4, borderLeftColor: '#F97316', borderWidth: 1, borderColor: '#FED7AA' },
  detailSectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 16 },
  ingredientRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  dotGreen: { backgroundColor: '#10B981' },
  dotGray: { backgroundColor: '#D1D5DB' },
  ingredientRowText: { fontSize: 16, color: '#1F2937' },
  ingredientRowGray: { color: '#9CA3AF' },
  missingLabel: { fontSize: 12, color: '#EF4444', marginLeft: 8 },
  stepRow: { flexDirection: 'row', marginBottom: 16 },
  stepNumber: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F97316', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stepNumberText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  stepText: { flex: 1, fontSize: 16, color: '#4B5563', paddingTop: 6 },
  tipsSection: { backgroundColor: '#FEF3C7', padding: 16, marginHorizontal: 20, marginBottom: 16, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#F59E0B' },
  tipsLabel: { fontSize: 14, fontWeight: '600', color: '#92400E', marginBottom: 8 },
  tipsText: { fontSize: 14, color: '#78350F' },
  backToRecipesButton: { backgroundColor: '#fff', marginHorizontal: 20, padding: 16, borderRadius: 16, alignItems: 'center', borderWidth: 2, borderColor: '#F97316' },
  backToRecipesButtonText: { color: '#F97316', fontSize: 18, fontWeight: '600' },
});
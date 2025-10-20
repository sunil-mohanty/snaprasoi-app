// SnapRasoi React Native App - Local Testing Version
// Copy this entire file to App.js in your Expo project

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Dimensions,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const { width } = Dimensions.get('window');

// ⚠️ IMPORTANT: Replace with your backend URL
const BACKEND_URL = 'http://localhost:3000'; // For testing on same computer
// OR use your local IP if testing on phone: 'http://192.168.1.X:3000'
// OR use deployed URL: 'https://your-app.onrender.com'

const App = () => {
  const [screen, setScreen] = useState('home');
  const [capturedImage, setCapturedImage] = useState(null);
  const [detectedIngredients, setDetectedIngredients] = useState([]);
  const [suggestedRecipes, setSuggestedRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');

  // Recipe Database (same as backend for matching)
  const recipeDatabase = [
    {
      id: 1,
      name: "Aloo Gobi",
      ingredients: ["potato", "cauliflower", "onion", "tomato", "turmeric", "cumin"],
      time: "30 mins",
      servings: 4,
      difficulty: "Easy",
      steps: [
        "Heat oil in a pan and add cumin seeds",
        "Add chopped onions and sauté until golden",
        "Add ginger-garlic paste and cook for 2 minutes",
        "Add chopped tomatoes, turmeric, and spices",
        "Add potato and cauliflower florets",
        "Cover and cook on low heat for 20 minutes",
        "Garnish with coriander leaves and serve hot"
      ],
      emoji: "🥔🥦"
    },
    {
      id: 2,
      name: "Paneer Butter Masala",
      ingredients: ["paneer", "tomato", "onion", "cream", "butter", "cashew"],
      time: "35 mins",
      servings: 4,
      difficulty: "Medium",
      steps: [
        "Blend tomatoes, onions, and cashews into a smooth paste",
        "Heat butter in a pan and add the paste",
        "Cook until oil separates, add cream and spices",
        "Add paneer cubes and simmer for 5 minutes",
        "Garnish with kasuri methi and serve with naan"
      ],
      emoji: "🧈🧀"
    },
    {
      id: 3,
      name: "Dal Tadka",
      ingredients: ["lentils", "onion", "tomato", "garlic", "cumin", "ghee"],
      time: "25 mins",
      servings: 4,
      difficulty: "Easy",
      steps: [
        "Pressure cook lentils with turmeric until soft",
        "Heat ghee and add cumin seeds",
        "Add chopped onions, tomatoes, and green chilies",
        "Pour the tadka over cooked dal",
        "Simmer for 5 minutes and serve hot with rice"
      ],
      emoji: "🍲"
    },
    {
      id: 4,
      name: "Vegetable Pulao",
      ingredients: ["rice", "carrot", "peas", "onion", "potato", "cumin"],
      time: "30 mins",
      servings: 4,
      difficulty: "Easy",
      steps: [
        "Soak rice for 15 minutes",
        "Heat ghee and add whole spices",
        "Add sliced onions and sauté",
        "Add mixed vegetables and cook for 3 minutes",
        "Add rice and water, cook until done",
        "Garnish with fried onions and serve with raita"
      ],
      emoji: "🍚🥕"
    },
    {
      id: 5,
      name: "Tomato Rasam",
      ingredients: ["tomato", "lentils", "tamarind", "curry leaves", "mustard", "garlic"],
      time: "20 mins",
      servings: 4,
      difficulty: "Easy",
      steps: [
        "Boil tomatoes with tamarind and dal",
        "Mash well and add rasam powder",
        "Prepare tempering with mustard, curry leaves",
        "Add to the rasam mixture",
        "Bring to boil and serve hot with rice"
      ],
      emoji: "🍅"
    },
    {
      id: 6,
      name: "Aloo Paratha",
      ingredients: ["potato", "wheat flour", "onion", "coriander", "cumin", "ghee"],
      time: "40 mins",
      servings: 4,
      difficulty: "Medium",
      steps: [
        "Boil and mash potatoes with spices",
        "Make dough with wheat flour and water",
        "Stuff potato mixture into rolled dough",
        "Roll again and cook on tawa with ghee",
        "Serve hot with yogurt and pickle"
      ],
      emoji: "🫓🥔"
    },
    {
      id: 7,
      name: "Chole Masala",
      ingredients: ["chickpeas", "onion", "tomato", "ginger", "garlic", "cumin"],
      time: "45 mins",
      servings: 4,
      difficulty: "Medium",
      steps: [
        "Pressure cook chickpeas until soft",
        "Make a paste of onions, tomatoes, ginger, garlic",
        "Cook the paste with spices until oil separates",
        "Add chickpeas and simmer for 15 minutes",
        "Garnish with onions and serve with bhature"
      ],
      emoji: "🫘"
    },
    {
      id: 8,
      name: "Jeera Rice",
      ingredients: ["rice", "cumin", "ghee", "bay leaf"],
      time: "20 mins",
      servings: 4,
      difficulty: "Easy",
      steps: [
        "Soak rice for 10 minutes",
        "Heat ghee and add cumin seeds and bay leaf",
        "Add green chilies and sauté",
        "Add rice and water, bring to boil",
        "Cover and cook on low heat until done",
        "Fluff with fork and serve hot"
      ],
      emoji: "🍚"
    }
  ];

  // Check backend connection on startup
  useEffect(() => {
    checkBackendConnection();
  }, []);

  const checkBackendConnection = async () => {
    try {
      const response = await fetch(BACKEND_URL, {
        method: 'GET',
      });
      const data = await response.json();
      console.log('Backend connected:', data);
      setBackendStatus('connected');
      Alert.alert('✅ Backend Connected', 'SnapRasoi is ready to use!');
    } catch (error) {
      console.error('Backend connection failed:', error);
      setBackendStatus('disconnected');
      Alert.alert(
        '⚠️ Backend Not Connected',
        `Cannot reach backend at ${BACKEND_URL}\n\nMake sure:\n1. Backend is running\n2. URL is correct\n3. Phone is on same WiFi`,
        [
          { text: 'Use Demo Mode', onPress: () => setBackendStatus('demo') },
          { text: 'Retry', onPress: checkBackendConnection }
        ]
      );
    }
  };

  // Match recipes with ingredients
  const matchRecipes = (ingredients) => {
    const ingredientSet = new Set(ingredients.map(i => i.toLowerCase()));
    
    const scored = recipeDatabase.map(recipe => {
      const recipeIngredients = new Set(recipe.ingredients.map(i => i.toLowerCase()));
      const matches = [...ingredientSet].filter(i => recipeIngredients.has(i)).length;
      const missing = recipe.ingredients.filter(i => !ingredientSet.has(i.toLowerCase()));
      const matchPercentage = (matches / recipe.ingredients.length) * 100;
      
      return {
        ...recipe,
        matches,
        missing,
        matchPercentage,
        canMake: missing.length <= 2
      };
    });

    return scored
      .filter(r => r.canMake)
      .sort((a, b) => b.matchPercentage - a.matchPercentage);
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Needed', 'Camera permission is required to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      processImage(result.assets[0].uri);
    }
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      processImage(result.assets[0].uri);
    }
  };

  const processImage = async (imageUri) => {
    setCapturedImage(imageUri);
    setIsProcessing(true);
    setScreen('results');

    // If backend not connected, use demo mode
    if (backendStatus === 'demo' || backendStatus === 'disconnected') {
      console.log('Using demo mode - mock ingredients');
      setTimeout(() => {
        const mockIngredients = generateMockIngredients();
        setDetectedIngredients(mockIngredients);
        const recipes = matchRecipes(mockIngredients);
        setSuggestedRecipes(recipes);
        setIsProcessing(false);
      }, 2000);
      return;
    }

    // Call real backend
    try {
      console.log('Calling backend:', BACKEND_URL);
      
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'photo.jpg'
      });

      const response = await fetch(`${BACKEND_URL}/api/detect-ingredients`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);

      if (data.success) {
        setDetectedIngredients(data.ingredients);
        const recipes = matchRecipes(data.ingredients);
        setSuggestedRecipes(recipes);
      } else {
        throw new Error(data.error || 'Detection failed');
      }
    } catch (error) {
      console.error('Error processing image:', error);
      Alert.alert(
        'Detection Failed',
        'Could not analyze the image. Using demo mode instead.',
        [{ text: 'OK' }]
      );
      
      // Fallback to mock data
      const mockIngredients = generateMockIngredients();
      setDetectedIngredients(mockIngredients);
      const recipes = matchRecipes(mockIngredients);
      setSuggestedRecipes(recipes);
    } finally {
      setIsProcessing(false);
    }
  };

  const generateMockIngredients = () => {
    const mockIngredients = [
      "potato", "onion", "tomato", "rice", "lentils", "paneer",
      "carrot", "cauliflower", "peas", "cumin", "turmeric", "ghee"
    ];
    
    return mockIngredients
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.floor(Math.random() * 4) + 7);
  };

  const resetApp = () => {
    setScreen('home');
    setCapturedImage(null);
    setDetectedIngredients([]);
    setSuggestedRecipes([]);
    setSelectedRecipe(null);
  };

  // HOME SCREEN
  if (screen === 'home') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.homeContainer}>
            {/* Logo */}
            <View style={styles.logoContainer}>
              <View style={styles.logoCircle}>
                <Text style={styles.logoEmoji}>👨‍🍳</Text>
              </View>
              <Text style={styles.appTitle}>SnapRasoi</Text>
              <Text style={styles.appSubtitle}>Snap your fridge, cook instantly!</Text>
              
              {/* Backend Status Indicator */}
              <View style={styles.statusContainer}>
                <View style={[
                  styles.statusDot,
                  { backgroundColor: backendStatus === 'connected' ? '#10B981' : 
                                    backendStatus === 'demo' ? '#F59E0B' : '#EF4444' }
                ]} />
                <Text style={styles.statusText}>
                  {backendStatus === 'connected' ? 'Backend Connected' :
                   backendStatus === 'demo' ? 'Demo Mode' :
                   backendStatus === 'checking' ? 'Checking...' : 'Backend Offline'}
                </Text>
              </View>
            </View>

            {/* Features */}
            <View style={styles.featuresCard}>
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureEmoji}>📸</Text>
                </View>
                <View style={styles.featureText}>
                  <Text style={styles.featureTitle}>Snap Your Ingredients</Text>
                  <Text style={styles.featureDescription}>Take a photo of your fridge or pantry</Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureEmoji}>✨</Text>
                </View>
                <View style={styles.featureText}>
                  <Text style={styles.featureTitle}>AI Detection</Text>
                  <Text style={styles.featureDescription}>We identify what you have instantly</Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureEmoji}>👨‍🍳</Text>
                </View>
                <View style={styles.featureText}>
                  <Text style={styles.featureTitle}>Get Recipes</Text>
                  <Text style={styles.featureDescription}>Delicious Indian recipes you can make now</Text>
                </View>
              </View>
            </View>

            {/* CTA Buttons */}
            <TouchableOpacity style={styles.primaryButton} onPress={handleTakePhoto}>
              <Text style={styles.primaryButtonText}>📸 Take Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={handlePickImage}>
              <Text style={styles.secondaryButtonText}>🖼️ Choose from Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.testButton} onPress={checkBackendConnection}>
              <Text style={styles.testButtonText}>🔧 Test Backend Connection</Text>
            </TouchableOpacity>

            <Text style={styles.disclaimer}>Works best with clear photos in good lighting</Text>
            <Text style={styles.backendUrl}>Backend: {BACKEND_URL}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // RESULTS SCREEN
  if (screen === 'results' && !selectedRecipe) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>SnapRasoi</Text>
          <TouchableOpacity onPress={resetApp}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Captured Image */}
          {capturedImage && (
            <Image source={{ uri: capturedImage }} style={styles.capturedImage} />
          )}

          {/* Processing */}
          {isProcessing && (
            <View style={styles.processingContainer}>
              <ActivityIndicator size="large" color="#F97316" />
              <Text style={styles.processingText}>Detecting ingredients...</Text>
              <Text style={styles.processingSubtext}>Using AI magic ✨</Text>
            </View>
          )}

          {/* Detected Ingredients */}
          {!isProcessing && detectedIngredients.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Detected Ingredients</Text>
              <View style={styles.ingredientsContainer}>
                {detectedIngredients.map((ingredient, idx) => (
                  <View key={idx} style={styles.ingredientChip}>
                    <Text style={styles.ingredientText}>{ingredient}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Recipe Suggestions */}
          {!isProcessing && suggestedRecipes.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                You Can Make ({suggestedRecipes.length})
              </Text>
              {suggestedRecipes.map(recipe => (
                <TouchableOpacity
                  key={recipe.id}
                  style={styles.recipeCard}
                  onPress={() => setSelectedRecipe(recipe)}
                >
                  <View style={styles.recipeHeader}>
                    <View style={styles.recipeInfo}>
                      <View style={styles.recipeNameRow}>
                        <Text style={styles.recipeEmoji}>{recipe.emoji}</Text>
                        <Text style={styles.recipeName}>{recipe.name}</Text>
                      </View>
                      <View style={styles.recipeMetaRow}>
                        <Text style={styles.recipeMeta}>⏱️ {recipe.time}</Text>
                        <Text style={styles.recipeMeta}>👥 {recipe.servings}</Text>
                      </View>
                    </View>
                    <Text style={styles.arrowIcon}>→</Text>
                  </View>

                  {/* Match Bar */}
                  <View style={styles.matchBarContainer}>
                    <View style={styles.matchBarBg}>
                      <View 
                        style={[
                          styles.matchBarFill,
                          { width: `${recipe.matchPercentage}%` }
                        ]}
                      />
                    </View>
                    <Text style={styles.matchPercentage}>
                      {Math.round(recipe.matchPercentage)}%
                    </Text>
                  </View>

                  {recipe.missing.length > 0 && (
                    <Text style={styles.missingText}>
                      Missing: {recipe.missing.join(', ')}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {!isProcessing && suggestedRecipes.length === 0 && (
            <View style={styles.noResultsContainer}>
              <Text style={styles.noResultsText}>No recipes found</Text>
              <Text style={styles.noResultsSubtext}>
                Try adding more ingredients or take another photo
              </Text>
              <TouchableOpacity style={styles.retryButton} onPress={resetApp}>
                <Text style={styles.retryButtonText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // RECIPE DETAIL SCREEN
  if (selectedRecipe) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setSelectedRecipe(null)}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={resetApp}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Recipe Header */}
          <View style={styles.recipeDetailHeader}>
            <Text style={styles.recipeDetailEmoji}>{selectedRecipe.emoji}</Text>
            <Text style={styles.recipeDetailName}>{selectedRecipe.name}</Text>
            <View style={styles.recipeDetailMeta}>
              <Text style={styles.recipeDetailMetaText}>⏱️ {selectedRecipe.time}</Text>
              <Text style={styles.recipeDetailMetaText}>👥 {selectedRecipe.servings} servings</Text>
              <View style={styles.difficultyBadge}>
                <Text style={styles.difficultyText}>{selectedRecipe.difficulty}</Text>
              </View>
            </View>
          </View>

          {/* Ingredients */}
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Ingredients</Text>
            {selectedRecipe.ingredients.map((ingredient, idx) => {
              const hasIt = detectedIngredients.some(
                d => d.toLowerCase() === ingredient.toLowerCase()
              );
              return (
                <View key={idx} style={styles.ingredientRow}>
                  <View style={[styles.ingredientDot, hasIt ? styles.ingredientDotGreen : styles.ingredientDotGray]} />
                  <Text style={[styles.ingredientRowText, !hasIt && styles.ingredientRowTextGray]}>
                    {ingredient}
                  </Text>
                  {!hasIt && <Text style={styles.missingLabel}>(missing)</Text>}
                </View>
              );
            })}
          </View>

          {/* Steps */}
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Instructions</Text>
            {selectedRecipe.steps.map((step, idx) => (
              <View key={idx} style={styles.stepRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{idx + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>

          {/* Start Cooking Button */}
          <TouchableOpacity style={styles.startCookingButton}>
            <Text style={styles.startCookingText}>Start Cooking! 👨‍🍳</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF7ED',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  homeContainer: {
    padding: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 48,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    marginBottom: 16,
  },
  logoEmoji: {
    fontSize: 48,
  },
  appTitle: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  appSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 12,
    color: '#6B7280',
  },
  featuresCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FED7AA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  featureEmoji: {
    fontSize: 24,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  primaryButton: {
    backgroundColor: '#F97316',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F97316',
    marginBottom: 12,
  },
  secondaryButtonText: {
    color: '#F97316',
    fontSize: 18,
    fontWeight: '600',
  },
  testButton: {
    backgroundColor: '#E5E7EB',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  testButtonText: {
    color: '#4B5563',
    fontSize: 14,
    fontWeight: '600',
  },
  disclaimer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 12,
  },
  backendUrl: {
    textAlign: 'center',
    fontSize: 10,
    color: '#D1D5DB',
    marginTop: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  backButton: {
    fontSize: 16,
    color: '#6B7280',
  },
  closeButton: {
    fontSize: 24,
    color: '#6B7280',
  },
  capturedImage: {
    width: width,
    height: 200,
    marginBottom: 20,
  },
  processingContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  processingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 16,
  },
  processingSubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
  
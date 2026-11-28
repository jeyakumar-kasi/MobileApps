import { StatusBar } from 'expo-status-bar';
import { Text, View, FlatList, TextInput, Pressable } from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useEffect, useState} from 'react';
import {FontAwesome} from '@expo/vector-icons';
import "../global.css";
import ProductCard from '../../components/ProductCard';
import FiltersModal from '../../components/FiltersModal';

const BASE_URL = process.env.EXPO_PUBLIC_URL;

export default function App() {
  const [products, setProducts] = useState([]);
  const [numColumns, setNumColumns] = useState(1);
  const [openFiltersModal, setOpenFiltersModal] = useState(false);
  const [filters, setFilters] = useState({
    'search': ''
  });

  // Filters Modal
  const toggleFiltersModal = () => {
    setOpenFiltersModal(! openFiltersModal); // opposite state of current
  }

  // Get Products
  const fetchProductsData = async () => {
    try {
      if (!BASE_URL) {
        throw new Error('EXPO_PUBLIC_URL is not set');
      }

      const response = await fetch(
        `${BASE_URL}/api/products?query=${encodeURIComponent(filters.search)}`
      );
      if (!response.ok) {
        throw new Error(`Products request failed with status ${response.status}`);
      }

      const jsonData = await response.json();
      if (!Array.isArray(jsonData.results)) {
        throw new Error('Products response does not contain a results array');
      }

      console.log('My Products:', jsonData.results);
      setProducts(jsonData.results);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  }

  // After Page loads, Trigger Products call
  useEffect(() => {
    const timer = setTimeout(() => {
      if (filters.search.length === 0 || filters.search.length >= 3) {
        fetchProductsData();
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [filters]);

  
  return (
    <SafeAreaView className="flex-1">
      <View className="flex-row items-center gap-3 p-2">
        <View className="relative flex-1">
          <FontAwesome name="search" size={16} color="gray" className="absolute left-3 top-2.5 z-10"/>
          <TextInput 
            className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-2" 
            placeholder="Search ..." 
            onChangeText={(text) => setFilters({search: text})}
          />
        </View>
        <Pressable
          accessbilityRole="button"
          accessbilityLabel="Toggle Filters"
          className="h-10 w-5 items-right justify-center"
          onPress={toggleFiltersModal}
        >
          <FontAwesome name="filter" size={20} color="#aaa" />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Toggle product columns"
          className="h-10 w-5 items-right justify-center"
          onPress={() => setNumColumns((prev) => (prev === 2 ? 1 : 2))}
        >
          <FontAwesome name={numColumns === 2 ? "th-large": "th"} size={20} color="#aaa"/>
        </Pressable>        
      </View>
      
      <View className="bg-white flex-1">
        {
          products.length > 0 ? (
            <FlatList 
              data={products} 
              renderItem={({ item }) => <ProductCard product={item} /> }
              keyExtractor={(item) => String(item.id)}
              key={`flatlist-${numColumns}`}
              numColumns={numColumns}
              // contentContainerStyle={{ paddingBottom: 24 }}
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-lg font-semibold">
                {filters.search.length < 3 ? 'Keep editing ...' : 'No results found'}</Text>
            </View>
          )
        }
        {/* <StatusBar style="auto" /> */}
        <FiltersModal openFiltersModal={openFiltersModal} toggleFiltersModal={toggleFiltersModal} />
      </View>
    </SafeAreaView>
  );
}

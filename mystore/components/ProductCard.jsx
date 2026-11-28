
import {View, Text, Image} from 'react-native';

const BASE_URL = process.env.EXPO_PUBLIC_URL;

const ProductCard = ({product}) => {
    // console.log('Product', product);
    return (
        <View className="flex-1">
            <Image source={{uri: `${BASE_URL}${product?.image}`}} className="w-full h-52"/>
            <View className="p-8">
                <Text className="text-lg font-semibold">{product?.name}</Text>
                <Text className="text-sm text-gray-400">{product?.description}</Text>
                <View className="flex-row gap-x-3 mt-3 items-center">
                    <Text className="text-lg font-semibold">Rs. {product?.price}</Text>
                    <Text className="text-sm text-gray-500 line-through">Rs. {product?.mrp}</Text>
                </View>
            </View>            
        </View>
    )
}

export default ProductCard;
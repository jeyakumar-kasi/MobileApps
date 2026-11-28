
import {useState, useEffect} from 'react';
import {Text, View, Modal, Pressable, ScrollView, TouchableOpacity} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import {_cn} from '../lib/utils';


const BASE_URL = process.env.EXPO_PUBLIC_URL;

const filterGroups = [
    {key: 'categoryOptions', label: 'Category'},
    {key: 'sortOptions', label: 'Sort By'},
    {key: 'ratingOptions', label: 'Rating'},
    {key: 'availabilityOptions', label: 'Availability'},
];

const defaultFilters = {
    'categoryOptions': 'all',
    'sortOptions': 'all',
    'ratingOptions': 'all',
    'availabilityOptions': 'all'
}

const FiltersModal = ({openFiltersModal, toggleFiltersModal}) => {
    const [filterOptions, setFilterOptions] = useState(null);
    const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
    const [draftFilters, setDraftFilters] = useState(defaultFilters);
    const [showDiscardConfirmation, setShowDiscardConfirmation] = useState(false);

    const hasUnappliedChanges = filterGroups.some(
        ({key}) => draftFilters[key] !== appliedFilters[key]
    );

    const handleFilterChange = (filterName, value) => {
        setDraftFilters((prev) => ({
            ...prev,
            [filterName]: value
        }));        
    }

    const applyFilters = () => {
        setAppliedFilters(draftFilters);
        console.log('Filters: ', draftFilters);
        setShowDiscardConfirmation(false);
        toggleFiltersModal();
    }

    const resetFilters = () => {
        setDraftFilters(appliedFilters);
    }

    const closeFilters = () => {
        if (hasUnappliedChanges) {
            setShowDiscardConfirmation(true);
            return;
        }

        setDraftFilters(appliedFilters);
        toggleFiltersModal();
    }

    const discardChanges = () => {
        setDraftFilters(appliedFilters);
        setShowDiscardConfirmation(false);
        toggleFiltersModal();
    }
    
    const getFilterOptions = async() => {
        try {
            const response = await fetch(`${BASE_URL}/api/filters`);

            if (! response.ok) {
                throw new Error(`Failed to get filters. ${response.status}`);
            }
            const jsonData = await response.json();
            const results = jsonData?.results;
            if (
                !results ||
                typeof results !== 'object' ||
                Array.isArray(results) ||
                !filterGroups.every(({key}) => Array.isArray(results[key]))
            ) {
                throw new Error('Filter response must contain an array for each filter group.');
            }
            setFilterOptions(results);
        } catch (error) {
            console.error('Failed to fetch filters:', error);
        }
    }

    useEffect(() => {
        getFilterOptions();
    }, [])

    useEffect(() => {
        if (openFiltersModal) {
            setDraftFilters(appliedFilters);
            setShowDiscardConfirmation(false);
        }
    }, [openFiltersModal, appliedFilters]);

    return (
        <Modal 
            visible={openFiltersModal}
            transparent={true}
            animationType="slide"
            onRequestClose={closeFilters}
        >
            <View className="mt-[120px] flex-1 bg-white shadow-lg">
                <View className="relative flex-row items-center justify-center py-6">
                    <Text className="text-2xl font-semibold mt-5">Filters</Text>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Close"
                        onPress={closeFilters}
                        className="absolute right-4 top-3 p-2"
                    >
                        <FontAwesome name="close" size={24} color="#aaa" />
                    </Pressable>
                </View>

                <ScrollView
                    className="flex-1 px-5 pt-0"
                    contentContainerStyle={{paddingBottom: 24}}
                >
                    {filterGroups.map(({key, label}) => (
                        <View key={key} className="mb-4">
                            <Text className="my-4 text-xl font-semibold">{label}</Text>
                            <View className="flex-row flex-wrap gap-3">
                                {[{value: 'all', label: 'All'}, ...(filterOptions?.[key] ?? [])].map((item) => (
                                    <Pressable 
                                        key={item.value} 
                                        onPress={() => handleFilterChange(key, item.value)} 
                                        className={
                                            _cn(
                                                "rounded-lg border border-gray-300 px-4 py-2",
                                                draftFilters[key] === item.value && "bg-blue-500 border-blue-500"
                                            )
                                        }>
                                        <Text className={_cn(draftFilters[key] === item.value && "text-white font-medium")}>{item.label}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        </View>
                    ))}

                    <View className="flex-row gap-3 mt-10">
                        <TouchableOpacity
                            className="flex-1 max-w-[180px] border border-blue-500 bg-blue-500 rounded-md py-1 px-3"
                            onPress={applyFilters}
                        >
                            <Text className="text-center text-lg font-semibold text-white">Apply</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            className="flex-1 max-w-[180px] border border-blue-500 rounded-md py-1 px-3"
                            onPress={resetFilters}
                        >
                            <Text className="text-center text-lg font-semibold text-blue-500">Reset</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>

                {showDiscardConfirmation && (
                    <View className="absolute inset-0 z-10 items-center justify-center bg-black/50 px-6">
                        <View className="w-full max-w-[360px] rounded-lg bg-white p-5">
                            <Text className="text-lg font-semibold">You want to apply the changes?</Text>
                            <Text className="mt-2 text-gray-600">
                                Your filter changes have not been applied.
                            </Text>
                            <View className="mt-5 flex-row justify-end gap-3">
                                <Pressable
                                    accessibilityRole="button"
                                    onPress={applyFilters}
                                    className="rounded-md border border-gray-300 px-4 py-2"
                                >
                                    <Text>Apply Changes</Text>
                                </Pressable>
                                <Pressable
                                    accessibilityRole="button"
                                    onPress={discardChanges}
                                    className="rounded-md bg-blue-500 px-4 py-2"
                                >
                                    <Text className="font-semibold text-white">Discard</Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>
                )}
                
            </View>
        </Modal>
    )
};

export default FiltersModal;
import { Text, View, Pressable, ScrollView, TextInput, Keyboard, KeyboardAvoidingView, Platform, Linking } from "react-native";
import { useFonts } from "expo-font";
import { RFPercentage, RFValue } from "react-native-responsive-fontsize";
import { router } from "expo-router";
import { useState, useRef } from "react";

import ArrowLeftSvg from '../assets/icons/arrow-left.svg'

const Pressure = () => {

	const [loadedFonts] = useFonts({
    	Lato: require("../assets/fonts/Lato-Regular.ttf"),
		LatoBold: require("../assets/fonts/Lato-Bold.ttf")
  	});

	const [low, setLow] = useState("");
		const [high, setHigh] = useState("");
		const [result, setResult] = useState("");
		const [articles, setArticles] = useState([]);
		const [loadingArticles, setLoadingArticles] = useState(false);
	
		const scrollRef = useRef(null);
	
		const lowChange = (text) => {
			if (!/^[0-9.,]*$/.test(text)) return;
	
			if (text.length > 1 && text[0] === "0" && !text.startsWith("0.") && !text.startsWith("0,")) {
				setLow(text.slice(1)); // remove leading zero
				return;
			}
			if (text.length > 3) return;
	
			setLow(text);
		};
	
		const highChange = (text) => {
			if (!/^[0-9.,]*$/.test(text)) return;
	
			if (text.length > 1 && text[0] === "0" && !text.startsWith("0.") && !text.startsWith("0,")) {
				setHigh(text.slice(1)); // remove leading zero
				return;
			}
			if (text.length > 3) return;
			setHigh(text);
		};
	
		const calculatePressure= () => {	
			if (!low || !high) {
				alert('Пожалуйста, заполните все поля');
				return;
			};

			if (high < 120 && low < 80) setResult('Оптимальное давление');
			else if (high < 130 && low < 85) setResult('Нормальное давление');
			else if (high < 140 && low < 90) setResult('Высокое нормальное');
			else if (high < 160 && low < 100) setResult('Гипертония 1 степени');
			else if (high < 180 && low < 110) setResult('Гипертония 2 степени');
			else setResult('Гипертония 3 степени');
			Keyboard.dismiss();
			setTimeout(() => {
				scrollRef.current?.scrollToEnd({ animated: true });
			}, 100);
			loadPressureArticles();
		};

		const fetchPubMedIds = async (query) => {
			try {
				const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmode=json&retmax=5`;
				const res = await fetch(url);
				const data = await res.json();
				return data.esearchresult?.idlist || [];
			} catch (err) {
				console.log(err);
				return [];
			}
		};

		const fetchPubMedSummaries = async (ids) => {
			if (!ids.length) return [];
			try {
				const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(",")}&retmode=json`;
				const res = await fetch(url);
				const data = await res.json();
				return Object.values(data.result).filter(item => item.uid);
			} catch (err) {
				console.log(err);
				return [];
			}
		};

		const loadPressureArticles = async () => {
			setLoadingArticles(true);
			let ids = await fetchPubMedIds(`blood pressure AND humans AND hypertension`);
			const summaries = await fetchPubMedSummaries(ids);
			setArticles(summaries);
			setLoadingArticles(false);
		};

	if (!loadedFonts) return null;


	return(
		<View style={{flex:1}}>
			<View style={{gap:17, backgroundColor:"rgb(172 202 178)", height:225, paddingTop:70, paddingHorizontal:20, width:"100%", borderEndEndRadius:30, borderEndStartRadius:30, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
				<Pressable onPress={() => router.back()}><ArrowLeftSvg/></Pressable>
				<Text style={{fontFamily:"LatoBold", fontSize:RFValue(23), color:"white"}}>Артериальное давление</Text>
				<Text style={{fontFamily:"Lato", fontSize:RFValue(13), color:"white"}}>Классификация показателей АД</Text>
			</View>

			<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
				<ScrollView style={{width:"100%"}} contentContainerStyle={{flexDirection:"column", gap:15, alignItems:"center", paddingBottom: 30, paddingTop:30}} ref={scrollRef} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
					<View style={{alignItems:"center", gap:17, backgroundColor:"white", paddingVertical:30, paddingHorizontal:20, width:"90%", borderRadius:18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
						<View style={{gap:8, width:"90%"}}>
							<Text style={{marginLeft:2, color:"rgb(120 97 77)", fontFamily:"Lato", fontSize:RFValue(15)}}>Систолическое (верхнее) мм рт.ст.</Text>
							<TextInput
								keyboardType="decimal-pad"
								value={high}
								onChangeText={highChange}
								placeholder="120"
								placeholderTextColor="grey"
								style={{width:"100%", borderColor:"rgb(229 231 235)", borderRadius:12, borderWidth:2, paddingVertical:12, paddingHorizontal: 16}}

								/>
						</View>
						<View style={{gap:8, width:"90%"}}>
							<Text style={{marginLeft:2, color:"rgb(120 97 77)", fontFamily:"Lato", fontSize:RFValue(15)}}>Диастолическое (нижнее) мм рт.ст.</Text>
							<TextInput
								keyboardType="number-pad"
								value={low}
								onChangeText={lowChange}
								placeholder="80"
								placeholderTextColor="grey"
								style={{width:"100%", borderColor:"rgb(229 231 235)", borderRadius:12, borderWidth:2, paddingVertical:12, paddingHorizontal: 16}}
								/>
						</View>
						<Pressable style={{marginTop:10, backgroundColor:"rgb(172 202 178)", width:"90%", paddingHorizontal:16, paddingVertical:16, borderRadius:12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5}} onPress={calculatePressure}><Text style={{color:"white", fontFamily:"LatoBold", fontSize:RFValue(13), textAlign:"center"}}>Классифицировать АД</Text></Pressable>
					</View>
					{result !== "" ?

						<View style={{alignItems:"center", gap:17, backgroundColor:"white", paddingVertical:30, paddingHorizontal:20, width:"90%", borderRadius:18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
							<Text style={{color:"rgb(172 202 178)", fontFamily:"LatoBold", fontSize:RFValue(30)}}>{`${high}/${low}`}</Text>
							<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(15)}}>{result}</Text>
							<View style={{backgroundColor:"rgb(249 250 251)", width:"100%", paddingVertical:15, paddingHorizontal:15, borderRadius:18, gap:15}}>
								<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(12)}}>Классификация АД:</Text>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Оптимальное:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`<120/80`}</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Нормальное:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`120-129/80-84`}</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Высокое нормальное:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`130-139/85-89`}</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Гипертония 1 ст.:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`140-159/90-99`}</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Гипертония 2 ст.:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`160-179/100-109`}</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Гипертония 3 ст.:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`≥180/110`}</Text>
								</View>
							</View>
							{articles.length > 0 && (
								<View style={{backgroundColor: "rgb(249 250 251)", width: "100%", padding: 15, borderRadius: 18, gap: 10}}>
									<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(12)}}>Научные источники (PubMed):</Text>
									{loadingArticles && <Text style={{ fontSize: RFValue(11), color: "gray" }}>Загрузка источников…</Text>}
									{articles.map(a => (
										<Text key={a.uid} style={{fontSize: RFValue(11), color: "#2563eb"}} onPress={() => Linking.openURL(`https://pubmed.ncbi.nlm.nih.gov/${a.uid}/`)}>• {a.title}</Text>
									))}
								</View>
							)}
						</View>
						:
						null
					}
				</ScrollView>
			</KeyboardAvoidingView>
		</View>
	)
}

export default Pressure;
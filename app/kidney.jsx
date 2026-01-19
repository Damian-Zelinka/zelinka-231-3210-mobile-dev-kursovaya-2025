import { Text, View, Pressable, ScrollView, TextInput, Keyboard, KeyboardAvoidingView, Platform, Linking } from "react-native";
import { useFonts } from "expo-font";
import { RFValue } from "react-native-responsive-fontsize";
import { router } from "expo-router";
import { useState, useRef } from "react";

import ArrowLeftSvg from '../assets/icons/arrow-left.svg'

const Kidney = () => {

	const [loadedFonts] = useFonts({
    	Lato: require("../assets/fonts/Lato-Regular.ttf"),
		LatoBold: require("../assets/fonts/Lato-Bold.ttf")
  	});

	const [creatinine, setCreatinine] = useState("");
	const [age, setAge] = useState("");
	const [gender, setGender] = useState("male");
	const [result, setResult] = useState("");
	const [resultValue, setResultValue] = useState("");
  	const [articles, setArticles] = useState([]);
  	const [loadingArticles, setLoadingArticles] = useState(false);

	const actionSheetRef = useRef(null);
	const scrollRef = useRef(null);
	
	
	const creatinineChange = (text) => {
		if (!/^[0-9.,]*$/.test(text)) return;
								
		// Replace leading dot or comma with 0.
		if (text === "." || text === ",") {
			setCreatinine("0.");
			return;
		}

		let parts = text.split(/[.,]/); // split at dot or comma
		if (parts[0].length > 3) {
			parts[0] = parts[0].slice(0, 3);
		}
		if (parts[1] && parts[1].length > 2) {
			parts[1] = parts[1].slice(0, 2);
		}
			text = parts.join(".");
								
	
		const separators = (text.match(/[.,]/g) || []).length;
		if (separators > 1) {
			return;
		}

		if (text.length > 1 && text[0] === "0" && !text.startsWith("0.") && !text.startsWith("0,")) {
			setCreatinine(text.slice(1)); // remove leading zero
			return;
		}

		setCreatinine(text);
	};
		
	const ageChange = (text) => {
		if (!/^[0-9.,]*$/.test(text)) return;

		if (text.length > 1 && text[0] === "0" && !text.startsWith("0.") && !text.startsWith("0,")) {
			setAge(text.slice(1)); // remove leading zero
			return;
		}
		if (text.length > 3) return;
		setAge(text);
	};
	
	const calculateKidney= () => {
		if (!creatinine || !age || !gender) {
			alert('Пожалуйста, заполните все поля и выберите пол');
			return;
		}

		const creatinineMg = creatinine / 88.4;
		let gfr;
		
		if (gender === 'male') {
			gfr = 141 * Math.pow(Math.min(creatinineMg / 0.9, 1), -0.411) * Math.pow(Math.max(creatinineMg / 0.9, 1), -1.209) * Math.pow(0.993, age);
		} else {
			gfr = 141 * Math.pow(Math.min(creatinineMg / 0.7, 1), -0.329) * Math.pow(Math.max(creatinineMg / 0.7, 1), -1.209) * Math.pow(0.993, age) * 1.018;
		}

		gfr = Math.round(gfr);

		if (gfr >= 90) setResult('Норма или ХБП 1 ст.');
		else if (gfr >= 60) setResult('ХБП 2 степени');
		else if (gfr >= 45) setResult('ХБП 3а степени');
		else if (gfr >= 30) setResult('ХБП 3б степени');
		else if (gfr >= 15) setResult('ХБП 4 степени');
		else setResult('ХБП 5 степени');
		setResultValue(gfr);

		Keyboard.dismiss();
		setTimeout(() => {
    		scrollRef.current?.scrollToEnd({ animated: true });
		}, 100);
		loadKidneyArticles();
	};

	const fetchPubMedIds = async (query) => {
		const url =
			`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi` +
			`?db=pubmed&term=${encodeURIComponent(query)}&retmode=json&retmax=5`;

		const res = await fetch(url);
		const data = await res.json();
		return data.esearchresult?.idlist || [];
	};

	const fetchPubMedSummaries = async (ids) => {
		if (!ids.length) return [];

		const url =
			`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi` +
			`?db=pubmed&id=${ids.join(",")}&retmode=json`;

		const res = await fetch(url);
		const data = await res.json();

		return Object.values(data.result).filter(item => item.uid);
	};

	const loadKidneyArticles = async () => {
		setLoadingArticles(true);

		let ids = await fetchPubMedIds("kidney function");

		const summaries = await fetchPubMedSummaries(ids);
		setArticles(summaries);

		setLoadingArticles(false);
	};

	if (!loadedFonts) return null;


	return(
		<View style={{flex:1}}>
			<View style={{gap:17, backgroundColor:"rgb(212 71 32)", height:225, paddingTop:70, paddingHorizontal:20, width:"100%", borderEndEndRadius:30, borderEndStartRadius:30, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
				<Pressable onPress={() => router.back()}><ArrowLeftSvg/></Pressable>
				<Text style={{fontFamily:"LatoBold", fontSize:RFValue(23), color:"white"}}>Функция почек</Text>
				<Text style={{fontFamily:"Lato", fontSize:RFValue(13), color:"white"}}>Расчёт скорости клубочковой фильтрации</Text>
			</View>

			<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
				<ScrollView style={{width:"100%"}} contentContainerStyle={{flexDirection:"column", gap:15, alignItems:"center", paddingBottom: 30, paddingTop:30}} ref={scrollRef} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
					<View style={{alignItems:"center", gap:17, backgroundColor:"white", paddingVertical:30, paddingHorizontal:20, width:"90%", borderRadius:18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
						<View style={{gap:8, width:"90%"}}>
							<Text style={{marginLeft:2, color:"rgb(120 97 77)", fontFamily:"Lato", fontSize:RFValue(15)}}>Креатинин (мкмоль/л)</Text>
							<TextInput
								keyboardType="decimal-pad"
								value={creatinine}
								onChangeText={creatinineChange}
								placeholder="80"
								placeholderTextColor="grey"
								style={{width:"100%", borderColor:"rgb(229 231 235)", borderRadius:12, borderWidth:2, paddingVertical:12, paddingHorizontal: 16}}
				
								/>
						</View>
						<View style={{gap:8, width:"90%"}}>
							<Text style={{marginLeft:2, color:"rgb(120 97 77)", fontFamily:"Lato", fontSize:RFValue(15)}}>Возраст (лет)</Text>
							<TextInput
								keyboardType="number-pad"
								value={age}
								onChangeText={ageChange}
								placeholder="30"
								placeholderTextColor="grey"
								style={{width:"100%", borderColor:"rgb(229 231 235)", borderRadius:12, borderWidth:2, paddingVertical:12, paddingHorizontal: 16}}
								/>
						</View>
						<View style={{width:"90%"}}>
							<Text style={{marginLeft:2, color:"rgb(120 97 77)", fontFamily:"Lato", fontSize:RFValue(15)}}>Пол</Text>
							<View style={{flexDirection:"row", gap:15, width:"100%"}}>
								<Pressable style={{marginTop:10, borderWidth: gender === "female" ? 2 : 0, borderColor:"rgb(229 231 235)", backgroundColor: gender === "male" ? "rgb(212 71 32)" : "white", flex: 1, paddingHorizontal:16, paddingVertical:16, borderRadius:12}} onPress={()=>setGender("male")}><Text style={{color: gender === "male" ? "white" : "black", fontFamily:"Lato", fontSize:RFValue(13), textAlign:"center"}}>Мужской</Text></Pressable>
								<Pressable style={{marginTop:10, borderWidth: gender === "male" ? 2 : 0, borderColor:"rgb(229 231 235)", backgroundColor: gender === "female" ? "rgb(212 71 32)" : "white", flex: 1, paddingHorizontal:16, paddingVertical:16, borderRadius:12}} onPress={()=>setGender("female")}><Text style={{color: gender === "female" ? "white" : "black", fontFamily:"Lato", fontSize:RFValue(13), textAlign:"center"}}>Женский</Text></Pressable>
							</View>
						</View>
						<Pressable style={{marginTop:10, backgroundColor:"rgb(212 71 32)", width:"90%", paddingHorizontal:16, paddingVertical:16, borderRadius:12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5}} onPress={calculateKidney}><Text style={{color:"white", fontFamily:"LatoBold", fontSize:RFValue(13), textAlign:"center"}}>Рассчитать СКФ</Text></Pressable>
					</View>
					{result !== "" ?
				
						<View style={{alignItems:"center", gap:17, backgroundColor:"white", paddingVertical:30, paddingHorizontal:20, width:"90%", borderRadius:18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
							<Text style={{color:"rgb(212 71 32)", fontFamily:"LatoBold", fontSize:RFValue(40)}}>{resultValue}</Text>
							<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(15)}}>мл/мин/1.73м²</Text>
							<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(15)}}>{result}</Text>
							<View style={{backgroundColor:"rgb(249 250 251)", width:"100%", paddingVertical:15, paddingHorizontal:15, borderRadius:18, gap:15}}>
								<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(12)}}>Стадии ХБП:</Text>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Норма:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>≥ 90</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>ХБП 1 ст.:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>≥ 90</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>ХБП 2 ст.:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>60-89</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>ХБП 3а ст.:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>45-59</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>ХБП 3б ст.:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>30-44</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>ХБП 4 ст.:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>15-29</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>ХБП 5 ст.:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`< 15`}</Text>
								</View>
							</View>
							{articles.length > 0 && (
								<View style={{ backgroundColor: "rgb(249 250 251)", width: "100%", padding: 15, borderRadius: 18, gap: 10 }}>
									<Text style={{ color: "rgb(120 97 77)", fontFamily: "LatoBold", fontSize: RFValue(12) }}>Научные источники (PubMed):</Text>

									{loadingArticles && (<Text style={{ fontSize: RFValue(11), color: "gray" }}>Загрузка источников…</Text>)}

									{articles.map((a, index) => (
										<Text key={a.uid ?? index} style={{ fontSize: RFValue(11), color: "#2563eb" }} onPress={() => Linking.openURL(`https://pubmed.ncbi.nlm.nih.gov/${a.uid}/`) }>• {a.title}</Text>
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

export default Kidney;
import { Text, View, Pressable, ScrollView, TextInput, Keyboard, KeyboardAvoidingView, Platform, Linking  } from "react-native";
import { useFonts } from "expo-font";
import { RFValue } from "react-native-responsive-fontsize";
import { router } from "expo-router";
import { useState, useRef } from "react";
import ActionSheet from "react-native-actions-sheet";

import ArrowLeftSvg from '../assets/icons/arrow-left.svg'

const Bmr = () => {

	const [loadedFonts] = useFonts({
    	Lato: require("../assets/fonts/Lato-Regular.ttf"),
		LatoBold: require("../assets/fonts/Lato-Bold.ttf")
  	});


	const [weight, setWeight] = useState("");
	const [height, setHeight] = useState("");
	const [age, setAge] = useState("");
	const [gender, setGender] = useState("male");
	const [activityLevel, setActivityLevel] = useState("Минимальная (сидячий образ)");
	const [activityLevelValue, setActivityLevelValue] = useState(1.2);
	const [result, setResult] = useState("");
	const [articles, setArticles] = useState([]);
	const [loadingArticles, setLoadingArticles] = useState(false);

	const actionSheetRef = useRef(null);
	const scrollRef = useRef(null);
	
	
	const weightChange = (text) => {
		if (!/^[0-9.,]*$/.test(text)) return;
								
		// Replace leading dot or comma with 0.
		if (text === "." || text === ",") {
			setWeight("0.");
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
			setWeight(text.slice(1)); // remove leading zero
			return;
		}

		setWeight(text);
	};

	const heightChange = (text) => {
		if (!/^[0-9.,]*$/.test(text)) return;

		if (text.length > 1 && text[0] === "0" && !text.startsWith("0.") && !text.startsWith("0,")) {
			setHeight(text.slice(1)); // remove leading zero
			return;
		}
		if (text.length > 3) return;
		setHeight(text);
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
	
	const calculateBMR= () => {
		if (!weight || !height || !age || !gender) {
			alert('Пожалуйста, заполните все поля и выберите пол');
			return;
		}

		let bmr;
		if (gender === 'male') {
			bmr = 10 * weight + 6.25 * height - 5 * age + 5;
		} else {
			bmr = 10 * weight + 6.25 * height - 5 * age - 161;
		}

		const tdee = Math.round(bmr * activityLevelValue);
		Keyboard.dismiss();
		setTimeout(() => {
    		scrollRef.current?.scrollToEnd({ animated: true });
		}, 100);
		setResult(tdee);
		loadBmrArticles();
		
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

	const loadBmrArticles = async () => {
		setLoadingArticles(true);

		let ids = await fetchPubMedIds(
			"основной обмен веществ энергозатраты"
		);

		if (!ids.length) {
			ids = await fetchPubMedIds(
			`"Mifflin-St Jeor"[Title/Abstract]`
			);
		}

		const summaries = await fetchPubMedSummaries(ids);
		setArticles(summaries);

		setLoadingArticles(false);
	};



	if (!loadedFonts) return null;


	return(
		<View style={{flex:1}}>
			<View style={{gap:17, backgroundColor:"rgb(212 71 32)", height:225, paddingTop:70, paddingHorizontal:20, width:"100%", borderEndEndRadius:30, borderEndStartRadius:30, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
				<Pressable onPress={() => router.back()}><ArrowLeftSvg/></Pressable>
				<Text style={{fontFamily:"LatoBold", fontSize:RFValue(23), color:"white"}}>Суточная калорийность</Text>
				<Text style={{fontFamily:"Lato", fontSize:RFValue(13), color:"white"}}>Расчёт потребности в калориях</Text>
			</View>

			<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
				<ScrollView style={{width:"100%"}} contentContainerStyle={{flexDirection:"column", gap:15, alignItems:"center", paddingBottom: 30, paddingTop:30}} ref={scrollRef} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
					<View style={{alignItems:"center", gap:17, backgroundColor:"white", paddingVertical:30, paddingHorizontal:20, width:"90%", borderRadius:18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
						<View style={{gap:8, width:"90%"}}>
							<Text style={{marginLeft:2, color:"rgb(120 97 77)", fontFamily:"Lato", fontSize:RFValue(15)}}>Вес (кг)</Text>
							<TextInput
								keyboardType="decimal-pad"
								value={weight}
								onChangeText={weightChange}
								placeholder="70"
								placeholderTextColor="grey"
								style={{width:"100%", borderColor:"rgb(229 231 235)", borderRadius:12, borderWidth:2, paddingVertical:12, paddingHorizontal: 16}}
				
								/>
						</View>
						<View style={{gap:8, width:"90%"}}>
							<Text style={{marginLeft:2, color:"rgb(120 97 77)", fontFamily:"Lato", fontSize:RFValue(15)}}>Рост (см)</Text>
							<TextInput
								keyboardType="number-pad"
								value={height}
								onChangeText={heightChange}
								placeholder="170"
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
								placeholder="23"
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
						<View style={{width:"90%", gap:10}}>
							<Text style={{marginLeft:2, color:"rgb(120 97 77)", fontFamily:"Lato", fontSize:RFValue(15)}}>Уровень активности</Text>
							<Pressable onPress={() => actionSheetRef.current?.show()} style={{ width: "100%", borderWidth: 2, borderColor: "rgb(229 231 235)", borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16}}>
								<Text>{activityLevel}</Text>
							</Pressable>
						</View>

						<ActionSheet ref={actionSheetRef}>
							<Pressable style={{ padding: 20 }} onPress={() => { setActivityLevel("Минимальная (сидячий образ)"); setActivityLevelValue(1.2); actionSheetRef.current?.hide();}}>
								<Text>Минимальная (сидячий образ)</Text>
							</Pressable>

							<Pressable style={{ padding: 20 }} onPress={() => { setActivityLevel("Низкая (1-3 раза в неделю)"); setActivityLevelValue(1.375); actionSheetRef.current?.hide();}}>
								<Text>Низкая (1-3 раза в неделю)</Text>
							</Pressable>

							<Pressable style={{ padding: 20 }} onPress={() => { setActivityLevel("Средняя (3-5 раз в неделю)"); setActivityLevelValue(1.55); actionSheetRef.current?.hide();}}>
								<Text>Средняя (3-5 раз в неделю)</Text>
							</Pressable>

							<Pressable style={{ padding: 20 }} onPress={() => { setActivityLevel("Высокая (6-7 раз в неделю)"); setActivityLevelValue(1.725); actionSheetRef.current?.hide();}}>
								<Text>Высокая (6-7 раз в неделю)</Text>
							</Pressable>

							<Pressable style={{ padding: 20 }} onPress={() => { setActivityLevel("Очень высокая (2 раза в день)"); setActivityLevelValue(1.9); actionSheetRef.current?.hide();}}>
								<Text>Очень высокая (2 раза в день)</Text>
							</Pressable>
						</ActionSheet>
						<Pressable style={{marginTop:10, backgroundColor:"rgb(212 71 32)", width:"90%", paddingHorizontal:16, paddingVertical:16, borderRadius:12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5}} onPress={calculateBMR}><Text style={{color:"white", fontFamily:"LatoBold", fontSize:RFValue(13), textAlign:"center"}}>Рассчитать ИМТ</Text></Pressable>
					</View>
					{result !== "" ?
				
						<View style={{alignItems:"center", gap:17, backgroundColor:"white", paddingVertical:30, paddingHorizontal:20, width:"90%", borderRadius:18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
							<Text style={{color:"rgb(212 71 32)", fontFamily:"LatoBold", fontSize:RFValue(40)}}>{result}</Text>
							<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(15)}}>ккал/день</Text>
							<View style={{backgroundColor:"rgb(249 250 251)", width:"100%", paddingVertical:15, paddingHorizontal:15, borderRadius:18, gap:15}}>
								<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(12)}}>Рекомендации:</Text>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Для похудения:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{result - 500}</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Для поддержания:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{result}</Text>
								</View>
								<View style={{flexDirection:"row", justifyContent:"space-between"}}>
									<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Для набора массы:</Text>
									<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{result + 500}</Text>
								</View>
							</View>
							{articles.length > 0 && (
								<View style={{ backgroundColor: "rgb(249 250 251)", width: "100%", padding: 15, borderRadius: 18, gap: 10 }}>
									<Text style={{ color: "rgb(120 97 77)", fontFamily: "LatoBold", fontSize: RFValue(12) }}>Научные источники (PubMed):</Text>

									{loadingArticles && (<Text style={{ fontSize: RFValue(11), color: "gray" }}>Загрузка источников…</Text>)}

									{articles.map(a => (
										<Text key={a.uid} style={{ fontSize: RFValue(11), color: "#2563eb" }} onPress={() => Linking.openURL(`https://pubmed.ncbi.nlm.nih.gov/${a.uid}/`)}>• {a.title}</Text>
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

export default Bmr;
import { Text, View, Pressable, ScrollView, TextInput, Keyboard, Linking  } from "react-native";
import { useFonts } from "expo-font";
import { RFValue } from "react-native-responsive-fontsize";
import { router } from "expo-router";
import { useState, useRef } from "react";

import ArrowLeftSvg from '../assets/icons/arrow-left.svg'

const Bmi = () => {

	const [loadedFonts] = useFonts({
    	Lato: require("../assets/fonts/Lato-Regular.ttf"),
		LatoBold: require("../assets/fonts/Lato-Bold.ttf")
  	});


	const [weight, setWeight] = useState("");
	const [height, setHeight] = useState("");
	const [result, setResult] = useState("");
	const [articles, setArticles] = useState([]);
	const [loadingArticles, setLoadingArticles] = useState(false);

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

	const chooseResult = (value) => {
		if(value < 18.5) {
			return "Недостаточный вес";
		} else if(18.5 <= value && value <= 24.9) {
			return "Нормальный вес";
		} else if(25 <= value && value <= 29.9) {
			return "Избыточный вес";
		} else if(30 <= value) {
			return "Ожирение";
		}
	};

	const calculateBMI= () => {
		const weightValue = parseFloat(weight);
		const heightValue = parseFloat(height) / 100;

		if (!weight || !height) {
			alert('Пожалуйста, заполните все поля');
			return;
		};

		const bmi = (weightValue / (heightValue * heightValue)).toFixed(1);
		Keyboard.dismiss();
		setTimeout(() => {
    		scrollRef.current?.scrollToEnd({ animated: true });
		}, 100);
		setResult(bmi);
		loadBmiArticles();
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

	const loadBmiArticles = async () => {
		setLoadingArticles(true);

		let ids = await fetchPubMedIds("индекс массы тела ожирение");

		if (!ids.length) {
			ids = await fetchPubMedIds("BMI obesity health risk");
		}

		const summaries = await fetchPubMedSummaries(ids);
		setArticles(summaries);

		setLoadingArticles(false);
	};

	

	if (!loadedFonts) return null;


	return(
		<View style={{flex:1}}>
			<View style={{gap:17, backgroundColor:"rgb(233 167 82)", height:225, paddingTop:70, paddingHorizontal:20, width:"100%", borderEndEndRadius:30, borderEndStartRadius:30, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
				<Pressable onPress={() => router.back()}><ArrowLeftSvg/></Pressable>
				<Text style={{fontFamily:"LatoBold", fontSize:RFValue(23), color:"white"}}>Индекс массы тела</Text>
				<Text style={{fontFamily:"Lato", fontSize:RFValue(13), color:"white"}}>Введите ваши данные для расчёта ИМТ</Text>
			</View>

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
					<Pressable style={{marginTop:10, backgroundColor:"rgb(233 167 82)", width:"90%", paddingHorizontal:16, paddingVertical:16, borderRadius:12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5}} onPress={calculateBMI}><Text style={{color:"white", fontFamily:"LatoBold", fontSize:RFValue(13), textAlign:"center"}}>Рассчитать ИМТ</Text></Pressable>
				</View>
				{result !== "" ?

					<View style={{alignItems:"center", gap:17, backgroundColor:"white", paddingVertical:30, paddingHorizontal:20, width:"90%", borderRadius:18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
						<Text style={{color:"rgb(233 167 82)", fontFamily:"LatoBold", fontSize:RFValue(30)}}>{result}</Text>
						<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(15)}}>{chooseResult(result)}</Text>
						<View style={{backgroundColor:"rgb(249 250 251)", width:"100%", paddingVertical:15, paddingHorizontal:15, borderRadius:18, gap:15}}>
							<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(12)}}>Классификация ИМТ:</Text>
							<View style={{flexDirection:"row", justifyContent:"space-between"}}>
								<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Недостаточный вес:</Text>
								<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`< 18.5`}</Text>
							</View>
							<View style={{flexDirection:"row", justifyContent:"space-between"}}>
								<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Нормальный вес:</Text>
								<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`18.5 - 24.9`}</Text>
							</View>
							<View style={{flexDirection:"row", justifyContent:"space-between"}}>
								<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Избыточный вес:</Text>
								<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`25 - 29.9`}</Text>
							</View>
							<View style={{flexDirection:"row", justifyContent:"space-between"}}>
								<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Ожирение:</Text>
								<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`≥ 30`}</Text>
							</View>
						</View>
						{articles.length > 0 && (
							<View style={{ backgroundColor: "rgb(249 250 251)", width: "100%", padding: 15, borderRadius: 18, gap: 10 }}>
								<Text style={{ color: "rgb(120 97 77)", fontFamily: "LatoBold", fontSize: RFValue(12) }}>Научные источники (PubMed):</Text>

								{loadingArticles && (<Text style={{ fontSize: RFValue(11), color: "gray" }}>Загрузка источников…</Text>)}

								{articles.map(a => (
									<Text key={a.uid} style={{ fontSize: RFValue(11), color: "#2563eb" }} onPress={() => Linking.openURL(`https://pubmed.ncbi.nlm.nih.gov/${a.uid}/`) }>• {a.title}</Text>
								))}
							</View>
						)}
					</View>
					:
					null
				}
			</ScrollView>
		</View>
	)
}

export default Bmi;
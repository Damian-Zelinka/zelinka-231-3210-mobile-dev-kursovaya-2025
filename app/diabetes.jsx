import { Text, View, Pressable, ScrollView, TextInput, Keyboard, Linking  } from "react-native";
import { useFonts } from "expo-font";
import { RFValue } from "react-native-responsive-fontsize";
import { router } from "expo-router";
import { useState, useRef } from "react";
import ActionSheet from "react-native-actions-sheet";

import ArrowLeftSvg from '../assets/icons/arrow-left.svg'

const Diabetes = () => {

	const [loadedFonts] = useFonts({
    	Lato: require("../assets/fonts/Lato-Regular.ttf"),
		LatoBold: require("../assets/fonts/Lato-Bold.ttf")
  	});

	const [glucose, setGlucose] = useState("");
	const [type, setType] = useState("Натощак");
	const [result, setResult] = useState("");
	const [articles, setArticles] = useState([]);
	const [loadingArticles, setLoadingArticles] = useState(false);

	const actionSheetRef = useRef(null);
	const scrollRef = useRef(null);

	const glucoseChange = (text) => {
		if (!/^[0-9.,]*$/.test(text)) return;
								
		// Replace leading dot or comma with 0.
		if (text === "." || text === ",") {
			setGlucose("0.");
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
			setGlucose(text.slice(1)); // remove leading zero
			return;
		}

		setGlucose(text);
	};

	const calculateDiabetes= () => {

		if (!glucose || !type) {
			alert('Пожалуйста, заполните все поля');
			return;
		};

		if (type === 'Натощак') {
			if (glucose < 3.9) setResult('Гипогликемия');
			else if (glucose <= 5.5) setResult('Норма');
			else if (glucose <= 6.9) setResult('Преддиабет');
			else setResult('Диабет');
		} else if (type === 'Случайное измерение') {
			if (glucose < 3.9) setResult('Гипогликемия');
			else if (glucose < 11.1) setResult('Норма');
			else setResult('Возможен диабет');
		} else {
			if (glucose < 7.8) setResult('Норма');
			else if (glucose < 11.1) setResult('Нарушение толерантности');
			else setResult('Диабет');
		}
		
		Keyboard.dismiss();
		setTimeout(() => {
    		scrollRef.current?.scrollToEnd({ animated: true });
		}, 100);

		loadDiabetesArticles();
	};

	const fetchPubMedIds = async (query) => {
		const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmode=json&retmax=5`;
		const res = await fetch(url);
		const data = await res.json();
		return data.esearchresult?.idlist || [];
	};

	const fetchPubMedSummaries = async (ids) => {
		if (!ids.length) return [];
		const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(",")}&retmode=json`;
		const res = await fetch(url);
		const data = await res.json();
		return Object.values(data.result).filter(item => item.uid);
	};

	const loadDiabetesArticles = async () => {
		setLoadingArticles(true);

		// Try Russian query first
		let ids = await fetchPubMedIds("глюкоза диабет уровень крови");

		// Fallback to English if nothing found
		if (!ids.length) {
			ids = await fetchPubMedIds(`"blood glucose" AND diabetes AND humans`);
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
				<Text style={{fontFamily:"LatoBold", fontSize:RFValue(23), color:"white"}}>Уровень глюкозы</Text>
				<Text style={{fontFamily:"Lato", fontSize:RFValue(13), color:"white"}}>Анализ показателей глюкозы крови</Text>
			</View>
			<ScrollView style={{width:"100%"}} contentContainerStyle={{flexDirection:"column", gap:15, alignItems:"center", paddingBottom: 30, paddingTop:30}} ref={scrollRef} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
				<View style={{alignItems:"center", gap:17, backgroundColor:"white", paddingVertical:30, paddingHorizontal:20, width:"90%", borderRadius:18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
					<View style={{width:"90%", gap:10}}>
							<Text style={{marginLeft:2, color:"rgb(120 97 77)", fontFamily:"Lato", fontSize:RFValue(15)}}>Тип измерения</Text>
							<Pressable onPress={() => actionSheetRef.current?.show()} style={{ width: "100%", borderWidth: 2, borderColor: "rgb(229 231 235)", borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16}}>
								<Text>{type}</Text>
							</Pressable>
						</View>

						<ActionSheet ref={actionSheetRef}>
							<Pressable style={{ padding: 20 }} onPress={() => { setType("Натощак"); actionSheetRef.current?.hide();}}>
								<Text>Натощак</Text>
							</Pressable>

							<Pressable style={{ padding: 20 }} onPress={() => { setType("Случайное измерение"); actionSheetRef.current?.hide();}}>
								<Text>Случайное измерение</Text>
							</Pressable>

							<Pressable style={{ padding: 20 }} onPress={() => { setType("Через 2 часа после еды"); actionSheetRef.current?.hide();}}>
								<Text>Через 2 часа после еды</Text>
							</Pressable>
						</ActionSheet>
					<View style={{gap:8, width:"90%"}}>
						<Text style={{marginLeft:2, color:"rgb(120 97 77)", fontFamily:"Lato", fontSize:RFValue(15)}}>Уровень глюкозы (ммоль/л)</Text>
						<TextInput
							keyboardType="decimal-pad"
							value={glucose}
							onChangeText={glucoseChange}
							placeholder="7"
							placeholderTextColor="grey"
							style={{width:"100%", borderColor:"rgb(229 231 235)", borderRadius:12, borderWidth:2, paddingVertical:12, paddingHorizontal: 16}}
							/>
					</View>
					<Pressable style={{marginTop:10, backgroundColor:"rgb(233 167 82)", width:"90%", paddingHorizontal:16, paddingVertical:16, borderRadius:12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5}} onPress={calculateDiabetes}><Text style={{color:"white", fontFamily:"LatoBold", fontSize:RFValue(13), textAlign:"center"}}>Анализировать уровень</Text></Pressable>
				</View>
				{result !== "" ?

					<View style={{alignItems:"center", gap:17, backgroundColor:"white", paddingVertical:30, paddingHorizontal:20, width:"90%", borderRadius:18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}>
						<Text style={{color:"rgb(233 167 82)", fontFamily:"LatoBold", fontSize:RFValue(30)}}>{glucose}</Text>
						<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(15)}}>{result}</Text>
						<View style={{backgroundColor:"rgb(249 250 251)", width:"100%", paddingVertical:15, paddingHorizontal:15, borderRadius:18, gap:15}}>
							<Text style={{color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`Нормы глюкозы (натощак):`}</Text>
							<View style={{flexDirection:"row", justifyContent:"space-between"}}>
								<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Норма:</Text>
								<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`3.9 - 5.5 ммоль/л`}</Text>
							</View>
							<View style={{flexDirection:"row", justifyContent:"space-between"}}>
								<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Преддиабет:</Text>
								<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`5.6 - 6.9 ммоль/л`}</Text>
							</View>
							<View style={{flexDirection:"row", justifyContent:"space-between"}}>
								<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Диабет:</Text>
								<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`≥ 7.0 ммоль/л`}</Text>
							</View>
							<View style={{flexDirection:"row", justifyContent:"space-between"}}>
								<Text style={{color:"black", fontFamily:"Lato", fontSize:RFValue(12)}}>Гипогликемия:</Text>
								<Text style={{color:"black", fontFamily:"LatoBold", fontSize:RFValue(12)}}>{`< 3.9 ммоль/л`}</Text>
							</View>
						</View>
						{articles.length > 0 && (
							<View style={{ backgroundColor:"rgb(249 250 251)", width:"100%", padding:15, borderRadius:18, gap:10 }}>
								<Text style={{ color:"rgb(120 97 77)", fontFamily:"LatoBold", fontSize:RFValue(12) }}>Научные источники (PubMed):</Text>

								{loadingArticles && (<Text style={{ fontSize: RFValue(11), color: "gray" }}>Загрузка источников…</Text>)}

								{articles.map(a => (
									<Text key={a.uid} style={{ fontSize: RFValue(11), color:"#2563eb" }} onPress={() => Linking.openURL(`https://pubmed.ncbi.nlm.nih.gov/${a.uid}/`)}>• {a.title}</Text>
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

export default Diabetes;
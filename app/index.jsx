import { Text, View, Pressable, ScrollView  } from "react-native";
import { useFonts } from "expo-font";
import { RFPercentage, RFValue } from "react-native-responsive-fontsize";
import { router } from "expo-router";

import TitleSvg from "../assets/icons/title.svg";
import ArrowRightSvg from "../assets/icons/arrow-right.svg"
import BmiSvg from "../assets/icons/bmi.svg"
import BmrSvg from "../assets/icons/bmr.svg"
import HeartrateSvg from "../assets/icons/heartrate.svg"
import DiabetesSvg from "../assets/icons/diabetes.svg"
import KidneySvg from "../assets/icons/kidney.svg"

const Index = () => {


	const [loadedFonts] = useFonts({
    	Lato: require("../assets/fonts/Lato-Regular.ttf"),
  	});


	if (!loadedFonts) return null;
		
	return (
		<View style={{backgroundColor:"rgb(172, 202, 178)", flex:1, paddingTop:80, alignItems: 'center', flexDirection:"column", gap:20}}>
			<View style={{backgroundColor: 'white', borderRadius: 50, padding:20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}}><TitleSvg/></View>
			<Text style={{fontFamily:"Lato", fontSize:RFValue(30), textAlign:"center", color:"white"}}>Медицинский калькулятор</Text>
			<Text style={{fontFamily:"Lato", fontSize:RFValue(14), textAlign:"center", color:"white"}}>Расчёт физиологических показателей</Text>
			
			<ScrollView style={{width:"100%"}} contentContainerStyle={{flexDirection:"column", gap:10, alignItems:"center", paddingBottom: 30,}} showsVerticalScrollIndicator={false}>
				<Pressable style={{width:"90%", height:80, backgroundColor:"white", borderRadius:16, flexDirection:"row", shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}} onPress={() => router.push("/bmi")}>
					<View style={{flexDirection:"row", alignItems:"center", justifyContent:"space-between", flex:1, padding:15}}>
						<View style={{flexDirection:"row", gap:10, alignItems:"center"}}>
							<View style={{backgroundColor:"rgba(233, 167, 82, 0.2)", padding:15, borderRadius:12}}><BmiSvg/></View>
							<View style={{gap:7}}>
								<Text style={{fontFamily:"Lato", fontSize:RFValue(16), color:"rgba(120, 97, 77, 1)", width:200}}>Индекс массы тела</Text>
								<Text style={{fontFamily:"Lato", fontSize:RFValue(12), color:"rgba(107, 114, 128, 1)"}}>Расчёт ИМТ</Text>
							</View>
						</View>
						<ArrowRightSvg/>
					</View>
				</Pressable>

				<Pressable style={{width:"90%", height:90, backgroundColor:"white", borderRadius:16, flexDirection:"row", shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}} onPress={() => router.push("/bmr")}>
					<View style={{flexDirection:"row", alignItems:"center", justifyContent:"space-between", flex:1, padding:15}}>
						<View style={{flexDirection:"row", gap:10, alignItems:"center"}}>
							<View style={{backgroundColor:"rgba(212, 71, 32, 0.2)", padding:15, borderRadius:12}}><BmrSvg/></View>
							<View style={{gap:4}}>
								<Text style={{fontFamily:"Lato", fontSize:RFValue(16), color:"rgba(120, 97, 77, 1)", width:200}}>Суточная калорийность</Text>
								<Text style={{fontFamily:"Lato", fontSize:RFValue(12), color:"rgba(107, 114, 128, 1)"}}>Потребность в калориях</Text>
							</View>
						</View>
						<ArrowRightSvg/>
					</View>
				</Pressable>

				<Pressable style={{width:"90%", height:90, backgroundColor:"white", borderRadius:16, flexDirection:"row", shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}} onPress={() => router.push("/pressure")}>
					<View style={{flexDirection:"row", alignItems:"center", justifyContent:"space-between", flex:1, padding:15}}>
						<View style={{flexDirection:"row", gap:10, alignItems:"center"}}>
							<View style={{backgroundColor:"rgba(172, 202, 178, 0.4)", padding:15, borderRadius:12}}><HeartrateSvg/></View>
							<View style={{gap:4}}>
								<Text style={{fontFamily:"Lato", fontSize:RFValue(16), color:"rgba(120, 97, 77, 1)", width:200}}>Артериальное давление</Text>
								<Text style={{fontFamily:"Lato", fontSize:RFValue(12), color:"rgba(107, 114, 128, 1)"}}>Классификация АД</Text>
							</View>
						</View>
						<ArrowRightSvg/>
					</View>
				</Pressable>

				<Pressable style={{width:"90%", height:90, backgroundColor:"white", borderRadius:16, flexDirection:"row", shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}} onPress={() => router.push("/diabetes")}>
					<View style={{flexDirection:"row", alignItems:"center", justifyContent:"space-between", flex:1, padding:15}}>
						<View style={{flexDirection:"row", gap:10, alignItems:"center"}}>
							<View style={{backgroundColor:"rgba(233, 167, 82, 0.2)", padding:15, borderRadius:12}}><DiabetesSvg/></View>
							<View style={{gap:4}}>
								<Text style={{fontFamily:"Lato", fontSize:RFValue(16), color:"rgba(120, 97, 77, 1)", width:200}}>Уровень глюкозы</Text>
								<Text style={{fontFamily:"Lato", fontSize:RFValue(12), color:"rgba(107, 114, 128, 1)"}}>Анализ глюкозы крови</Text>
							</View>
						</View>
						<ArrowRightSvg/>
					</View>
				</Pressable>

				<Pressable style={{width:"90%", height:90, backgroundColor:"white", borderRadius:16, flexDirection:"row", shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5,}} onPress={() => router.push("/kidney")}>
					<View style={{flexDirection:"row", alignItems:"center", justifyContent:"space-between", flex:1, padding:15}}>
						<View style={{flexDirection:"row", gap:10, alignItems:"center"}}>
							<View style={{backgroundColor:"rgba(212, 71, 32, 0.2)", padding:15, borderRadius:12}}><KidneySvg/></View>
							<View style={{gap:4}}>
								<Text style={{fontFamily:"Lato", fontSize:RFValue(16), color:"rgba(120, 97, 77, 1)", width:200}}>Функция почек</Text>
								<Text style={{fontFamily:"Lato", fontSize:RFValue(12), color:"rgba(107, 114, 128, 1)"}}>Расчёт СКФ</Text>
							</View>
						</View>
						<ArrowRightSvg/>
					</View>
				</Pressable>
			</ScrollView>
		</View>
	);
}

export default Index;
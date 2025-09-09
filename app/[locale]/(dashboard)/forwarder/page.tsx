"use client"
import DashboardHeroForwarder from "@/components/DashboardHeroForwarder";
import { getPromotion } from "@/lib/offers.actions";
import { Promotion } from "@/lib/types";
import {  useEffect, useState } from "react";



export default function ForwarderPage() {
  const [, setDataPromotion] = useState<Promotion | null>(null);


  // const handleCancel = (offerId: string) => {
  //   console.log("Canceling offer:", offerId);
  // };

  // const handleDelete = (offerId: string) => {
  //   console.log("Deleting offer:", offerId);
  // };

  // const handleEdit = (offerId: string) => {
  //   console.log("Editing offer:", offerId);
  // };

  useEffect(() => {    
    getPromotion().then((data) => {
      setDataPromotion(data.data);
    });
  }, []);

  return (

      <div className="w-full min-h-screen bg-gradient-to-b from-slate-50 to-white">
       <DashboardHeroForwarder />
      </div>
  );
}